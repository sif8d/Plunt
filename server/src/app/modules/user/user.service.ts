import bcrypt from "bcrypt";
import mongoose, { Types, type AnyKeys, type HydratedDocument } from "mongoose";
import { createHash, randomBytes, randomInt } from "node:crypto";
import { sendEmailChangeCode, sendPasswordResetCode, sendVerificationCode } from "../../../utils/mailer.ts";
import { DATA_STORAGE } from "../../constants/user.constants.ts";
import { AppError } from "../../errors/appError.ts";
import { REFRESH_TOKEN_TTL_MS, signToken } from "../../utils/token.ts";
import {
  deleteNotificationsBetweenUsers,
  deleteUnreadFollowRequestNotification,
  deleteUnreadFollowRequestNotificationsBetweenUsers,
} from "../notification/notification.cleanup.ts";
import { createNotification } from "../notification/notification.service.ts";
import { getPostsByIds } from "../post/post.service.ts";
import {
  notifyChatReadReceiptsChanged,
  notifyChatTypingStopped,
} from "../chat/chat.service.ts";
import {
  disconnectUser,
  syncUserActiveStatus,
} from "../../realtime/socket.emitter.ts";
import { clearDeactivationFields, isDeactivationExpired } from "./deactivation.ts";
import { clearDeletionFields, hardDeleteUser, isDeletionExpired } from "./deletion.ts";
import { Comment } from "../comment/comment.model.ts";
import { EmailChange } from "./emailChange.model.ts";
import { PasswordReset } from "./passwordReset.model.ts";
import { PendingUser, type IPendingUser } from "./pendingUser.model.ts";
import { User } from "./user.model.ts";
import type { IUser, PublicUser, UserDocument, UserRelation } from "./user.types.ts";
import type {
  ActivitySection,
  ChangeEmailRequestInput,
  ChangePasswordInput,
  DeactivateAccountInput,
  DeleteAccountInput,
  ForgotPasswordInput,
  LoginUserInput,
  PaginationParams,
  ProfileQuery,
  RegisterUserInput,
  ResendEmailInput,
  ResetPasswordInput,
  SearchUsersQuery,
  SettingsSection,
  UpdateProfileInput,
  VerifyEmailCodeInput,
  VerifyEmailInput,
} from "./user.validation.ts";

export const checkUsernameAvailability = async (username: string) => {
  const [existingUser, pendingUser] = await Promise.all([
    User.exists({
      "profile.personaleInfo.username": username,
    }),
    PendingUser.exists({
      username,
      createdAt: { $gt: new Date(Date.now() - CODE_TTL_MS) },
    }),
  ]);

  return {
    username,
    available: !existingUser && !pendingUser,
  };
};

export const registerUser = async (data: RegisterUserInput) => {
  const existingEmail = await User.findOne({ email: data.email });
  if (existingEmail) {
    throw new AppError("email_already_exist", "Email already exists.", 409);
  }

  const existingUsername = await User.findOne({
    "profile.personaleInfo.username": data.username,
  });
  if (existingUsername) {
    throw new AppError("username_already_exist", "Username already exists.", 409);
  }

  const pendingUsername = await PendingUser.findOne({
    username: data.username,
    email: { $ne: data.email },
    createdAt: { $gt: new Date(Date.now() - CODE_TTL_MS) },
  }).select("_id");
  if (pendingUsername) {
    throw new AppError("username_already_exist", "Username already exists.", 409);
  }

  const code = generateCode();
  const passwordHash = await bcrypt.hash(data.password, 12);
  const codeHash = hashCode(code);

  await PendingUser.findOneAndUpdate(
    { email: data.email },
    {
      $set: {
        name: data.name,
        username: data.username,
        email: data.email,
        passwordHash,
        codeHash,
        attempts: 0,
        createdAt: new Date(),
        avatar: data.avatar,
        gender: data.gender,
        country: data.country,
        dateOfBirth: data.dateOfBirth,
        session: data.session,
      },
    },
    { upsert: true, returnDocument: "after" },
  );

  let delivery;

  try {
    delivery = await sendVerificationCode(data.email, code);
  } catch (error) {
    await PendingUser.deleteOne({ email: data.email });
    console.error(error);
    throw new AppError("email_send_failed", "Could not send the verification email.", 502);
  }

  return { devCode: delivery.devCode };
};

export const verifyEmail = async (data: VerifyEmailInput) => {
  const pending = await PendingUser.findOne({ email: data.email });

  if (!pending || isExpired(pending.createdAt)) {
    await PendingUser.deleteOne({ email: data.email });
    throw new AppError("verification_invalid", "Verification code is invalid or expired.", 400);
  }

  if (pending.attempts >= 5) {
    await PendingUser.deleteOne({ email: data.email });
    throw new AppError("too_many_attempts", "Too many attempts. Request a new code.", 429);
  }

  if (hashCode(data.code) !== pending.codeHash) {
    await PendingUser.updateOne({ email: data.email }, { $inc: { attempts: 1 } });
    throw new AppError("code_mismatch", "Invalid verification code.", 400);
  }

  const token = generateToken();

  try {
    const user = await createUserFromPending(pending, token);
    await PendingUser.deleteOne({ email: data.email });

    const sessions = user.profile.settings.security.activeSessions as unknown as {
      _id: Types.ObjectId;
    }[];

    return {
      user: toPublicUser(user),
      token,
      accessToken: signToken(user._id.toString()),
      sessionId: sessions[0]?._id ?? null,
    };
  } catch (error) {
    if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
      throw new AppError("user_already_exists", "This email or username is already registered.", 409);
    }
    throw error;
  }
};

export const resendCode = async (data: ResendEmailInput) => {
  const pending = await PendingUser.findOne({ email: data.email });

  if (!pending) {
    throw new AppError("verification_invalid", "No pending registration for this email.", 400);
  }

  const code = generateCode();
  const codeHash = hashCode(code);

  await PendingUser.updateOne({ email: data.email }, { $set: { codeHash, attempts: 0, createdAt: new Date() } });

  let delivery;

  try {
    delivery = await sendVerificationCode(data.email, code);
  } catch (error) {
    await PendingUser.deleteOne({ email: data.email });
    console.error(error);
    throw new AppError("email_send_failed", "Could not send the verification email.", 502);
  }

  return { devCode: delivery.devCode };
};

export const forgotPassword = async (data: ForgotPasswordInput) => {
  const user = await User.findOne({ email: data.email });

  // Do not reveal whether the email is registered.
  if (!user) {
    return;
  }

  const code = generateCode();
  const codeHash = await bcrypt.hash(code, 12);

  await PasswordReset.findOneAndUpdate(
    { user: user._id },
    {
      $set: {
        email: data.email,
        codeHash,
        attempts: 0,
        createdAt: new Date(),
      },
    },
    { upsert: true, returnDocument: "after" },
  );

  try {
    await sendPasswordResetCode(data.email, code);
  } catch (error) {
    await PasswordReset.deleteOne({ user: user._id });
    console.error(error);
    throw new AppError("email_send_failed", "Could not send the email.", 502);
  }
};

export const resendForgotCode = async (data: ResendEmailInput) => {
  const reset = await PasswordReset.findOne({ email: data.email });

  if (!reset) {
    throw new AppError("verification_invalid", "No pending password reset for this email.", 400);
  }

  const code = generateCode();
  const codeHash = await bcrypt.hash(code, 12);

  await PasswordReset.updateOne({ email: data.email }, { $set: { codeHash, attempts: 0, createdAt: new Date() } });

  try {
    await sendPasswordResetCode(data.email, code);
  } catch (error) {
    await PasswordReset.deleteOne({ email: data.email });
    console.error(error);
    throw new AppError("email_send_failed", "Could not send the email.", 502);
  }
};

export const resetPassword = async (data: ResetPasswordInput) => {
  const reset = await PasswordReset.findOne({ email: data.email });

  if (!reset || isExpired(reset.createdAt)) {
    await PasswordReset.deleteOne({ email: data.email });
    throw new AppError("verification_invalid", "Reset code is invalid or expired.", 400);
  }

  if (reset.attempts >= 5) {
    await PasswordReset.deleteOne({ email: data.email });
    throw new AppError("too_many_attempts", "Too many attempts. Request a new code.", 429);
  }

  const isMatch = await bcrypt.compare(data.code, reset.codeHash);
  if (!isMatch) {
    await PasswordReset.updateOne({ email: data.email }, { $inc: { attempts: 1 } });
    throw new AppError("code_mismatch", "Invalid reset code.", 400);
  }

  const passwordHash = await bcrypt.hash(data.newPassword, 12);

  await User.updateOne(
    { _id: reset.user },
    {
      $set: {
        password: passwordHash,
        "profile.settings.security.passwordLastChange": new Date(),
        "profile.settings.security.activeSessions": [],
        "profile.settings.security.currentSessionId": null,
      },
      $unset: { token: 1, tokenExpiresAt: 1 },
    },
  );

  await PasswordReset.deleteOne({ email: data.email });
};

export const changePassword = async (userId: Types.ObjectId, data: ChangePasswordInput) => {
  const user = (await User.findById(userId).select("+password")) as UserDocument | null;

  if (!user) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  const isCorrect = await user.comparePassword(data.currentPassword);
  if (!isCorrect) {
    throw new AppError("incorrect_password", "Current password is incorrect.", 401);
  }

  user.password = data.newPassword;
  user.profile.settings.security.passwordLastChange = new Date();
  await user.save();

  return { passwordLastChange: user.profile.settings.security.passwordLastChange };
};

export const requestEmailChange = async (userId: Types.ObjectId, data: ChangeEmailRequestInput) => {
  const user = await User.findById(userId).select("email");

  if (!user) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  if (data.newEmail === user.email) {
    throw new AppError("same_email", "New email must be different from the current email.", 400);
  }

  const existingEmail = await User.findOne({ email: data.newEmail });
  if (existingEmail) {
    throw new AppError("email_already_exist", "Email already exists.", 409);
  }

  const code = generateCode();
  const codeHash = await bcrypt.hash(code, 12);

  await EmailChange.findOneAndUpdate(
    { user: userId },
    {
      $set: {
        newEmail: data.newEmail,
        currentCodeHash: codeHash,
        newCodeHash: null,
        currentAttempts: 0,
        newAttempts: 0,
        currentCodeExpiresAt: codeExpiry(),
        newCodeExpiresAt: null,
        createdAt: new Date(),
      },
    },
    { upsert: true, returnDocument: "after" },
  );

  try {
    await sendEmailChangeCode(user.email, code);
  } catch (error) {
    await EmailChange.deleteOne({ user: userId });
    console.error(error);
    throw new AppError("email_send_failed", "Could not send the email.", 502);
  }
};

export const resendCurrentEmailCode = async (userId: Types.ObjectId) => {
  const change = await EmailChange.findOne({ user: userId });

  if (!change || !change.currentCodeHash) {
    throw new AppError("verification_invalid", "No pending email change for this account.", 400);
  }

  const user = await User.findById(userId).select("email");

  if (!user) {
    await EmailChange.deleteOne({ user: userId });
    throw new AppError("user_not_found", "User not found.", 404);
  }

  const code = generateCode();
  const codeHash = await bcrypt.hash(code, 12);

  await EmailChange.updateOne(
    { user: userId },
    {
      $set: {
        currentCodeHash: codeHash,
        currentAttempts: 0,
        currentCodeExpiresAt: codeExpiry(),
        createdAt: new Date(),
      },
    },
  );

  try {
    await sendEmailChangeCode(user.email, code);
  } catch (error) {
    await EmailChange.deleteOne({ user: userId });
    console.error(error);
    throw new AppError("email_send_failed", "Could not send the email.", 502);
  }
};

export const verifyCurrentEmailCode = async (userId: Types.ObjectId, data: VerifyEmailCodeInput) => {
  const change = await EmailChange.findOne({ user: userId });

  if (
    !change ||
    !change.currentCodeHash ||
    isCodeExpired(change.currentCodeExpiresAt)
  ) {
    await EmailChange.deleteOne({ user: userId });
    throw new AppError("verification_invalid", "Verification code is invalid or expired.", 400);
  }

  if (change.currentAttempts >= 5) {
    await EmailChange.deleteOne({ user: userId });
    throw new AppError("too_many_attempts", "Too many attempts. Request a new code.", 429);
  }

  const isMatch = await bcrypt.compare(data.code, change.currentCodeHash);
  if (!isMatch) {
    await EmailChange.updateOne({ user: userId }, { $inc: { currentAttempts: 1 } });
    throw new AppError("code_mismatch", "Invalid verification code.", 400);
  }

  const newCode = generateCode();
  const newCodeHash = await bcrypt.hash(newCode, 12);

  await EmailChange.updateOne(
    { user: userId },
    {
      $set: {
        newCodeHash,
        newAttempts: 0,
        newCodeExpiresAt: codeExpiry(),
        createdAt: new Date(),
      },
    },
  );

  try {
    await sendEmailChangeCode(change.newEmail, newCode);
  } catch (error) {
    await EmailChange.deleteOne({ user: userId });
    console.error(error);
    throw new AppError("email_send_failed", "Could not send the email.", 502);
  }
};

export const resendNewEmailCode = async (userId: Types.ObjectId) => {
  const change = await EmailChange.findOne({ user: userId });

  if (!change || !change.newCodeHash) {
    throw new AppError("verification_invalid", "Verify your current email first.", 400);
  }

  const code = generateCode();
  const codeHash = await bcrypt.hash(code, 12);

  await EmailChange.updateOne(
    { user: userId },
    {
      $set: {
        newCodeHash: codeHash,
        newAttempts: 0,
        newCodeExpiresAt: codeExpiry(),
        createdAt: new Date(),
      },
    },
  );

  try {
    await sendEmailChangeCode(change.newEmail, code);
  } catch (error) {
    await EmailChange.deleteOne({ user: userId });
    console.error(error);
    throw new AppError("email_send_failed", "Could not send the email.", 502);
  }
};

export const verifyNewEmailCode = async (userId: Types.ObjectId, data: VerifyEmailCodeInput) => {
  const change = await EmailChange.findOne({ user: userId });

  if (
    !change ||
    !change.newCodeHash ||
    isCodeExpired(change.newCodeExpiresAt)
  ) {
    await EmailChange.deleteOne({ user: userId });
    throw new AppError("verification_invalid", "Verification code is invalid or expired.", 400);
  }

  if (change.newAttempts >= 5) {
    await EmailChange.deleteOne({ user: userId });
    throw new AppError("too_many_attempts", "Too many attempts. Request a new code.", 429);
  }

  const isMatch = await bcrypt.compare(data.code, change.newCodeHash);
  if (!isMatch) {
    await EmailChange.updateOne({ user: userId }, { $inc: { newAttempts: 1 } });
    throw new AppError("code_mismatch", "Invalid verification code.", 400);
  }

  const existingEmail = await User.findOne({
    email: change.newEmail,
    _id: { $ne: userId },
  });
  if (existingEmail) {
    await EmailChange.deleteOne({ user: userId });
    throw new AppError("email_already_exist", "Email already exists.", 409);
  }

  try {
    await User.updateOne({ _id: userId }, { $set: { email: change.newEmail } });
  } catch (error) {
    if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
      await EmailChange.deleteOne({ user: userId });
      throw new AppError("email_already_exist", "Email already exists.", 409);
    }
    throw error;
  }

  await EmailChange.deleteOne({ user: userId });
  return { email: change.newEmail };
};

// helpers
const generateToken = () => randomBytes(16).toString("hex");
const generateCode = () => String(randomInt(100000, 1000000));

const getRefreshExpiry = () => new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

const hashCode = (code: string) => createHash("sha256").update(code).digest("hex");

const isExpired = (createdAt: Date) => Date.now() - createdAt.getTime() > 10 * 60 * 1000;

const CODE_TTL_MS = 10 * 60 * 1000;

const codeExpiry = () => new Date(Date.now() + CODE_TTL_MS);

const isCodeExpired = (expiresAt: Date | null | undefined) =>
  !expiresAt || Date.now() >= expiresAt.getTime();

export const loginUser = async (data: LoginUserInput) => {
  const user = (await User.findOne({
    $or: [{ email: data.emailOrUsername }, { "profile.personaleInfo.username": data.emailOrUsername }],
  }).select("+password")) as UserDocument | null;

  if (!user) {
    throw new AppError("invalid_credentials", "Email or username does not exist.", 401);
  }

  const isPasswordCorrect = await user.comparePassword(data.password);
  if (!isPasswordCorrect) {
    throw new AppError("invalid_password", "Password is incorrect.", 401);
  }

  if (user.status === "deleted") {
    if (isDeletionExpired(user)) {
      await hardDeleteUser(user._id);
      throw new AppError("invalid_credentials", "Email or username does not exist.", 401);
    }

    const token = generateToken();
    user.token = token;
    user.tokenExpiresAt = getRefreshExpiry();
    await user.save();

    return {
      deleted: true as const,
      token,
      accessToken: signToken(user._id.toString()),
      status: "deleted" as const,
      deletedAt: user.deletedAt,
    };
  }

  if (user.status === "deactive") {
    if (isDeactivationExpired(user)) {
      user.status = "active";
      Object.assign(user, clearDeactivationFields);
      await user.save();
    } else {
      return {
        deactivated: true as const,
        status: "deactive" as const,
        duration: user.deactivateAccountDuration,
        deactivatedAt: user.deactivatedAt,
      };
    }
  }

  const token = generateToken();
  user.token = token;
  user.tokenExpiresAt = getRefreshExpiry();

  let sessionId: Types.ObjectId | null = null;

  if (data.session) {
    const sessions = user.profile.settings.security.activeSessions as unknown as {
      _id: Types.ObjectId;
      device: string;
      browser: string | null;
      location: string | null;
      date: Date | null;
    }[];

    sessions.push({
      _id: new Types.ObjectId(),
      device: data.session.device,
      browser: data.session.browser,
      location: data.session.location,
      date: data.session.date,
    });

    sessionId = sessions[sessions.length - 1]!._id;
    user.profile.settings.security.currentSessionId = sessionId;
  }

  await user.save();

  await createNotification({
    recipientId: user._id,
    actorId: null,
    type: "login",
    session: data.session ?? undefined,
  });

  return {
    deactivated: false as const,
    user: toPublicUser(user),
    token,
    accessToken: signToken(user._id.toString()),
    sessionId,
  };
};

export const refreshAccessToken = async (refreshToken: string) => {
  const user = await User.findOne({ token: refreshToken }).select(
    "status deletedAt deactivatedAt deactivateAccountDuration tokenExpiresAt",
  );

  if (
    !user ||
    !user.tokenExpiresAt ||
    user.tokenExpiresAt.getTime() <= Date.now()
  ) {
    if (user) {
      await User.updateOne(
        { _id: user._id },
        { $unset: { token: 1, tokenExpiresAt: 1 } },
      );
    }
    throw new AppError("invalid_token", "Invalid or expired token.", 401);
  }

  if (user.status === "deleted") {
    if (isDeletionExpired(user)) {
      await hardDeleteUser(user._id);
      throw new AppError("invalid_token", "Invalid or expired token.", 401);
    }
  }

  return {
    accessToken: signToken(user._id.toString()),
    status: user.status,
    deletedAt: user.status === "deleted" ? user.deletedAt : null,
  };
};

export const deactivateAccount = async (userId: Types.ObjectId, data: DeactivateAccountInput) => {
  const user = await User.findById(userId).select("status");

  if (!user) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  if (user.status === "deactive") {
    throw new AppError("already_deactivated", "Your account is already deactivated.", 409);
  }

  const deactivatedAt = new Date();

  await User.updateOne(
    { _id: userId },
    {
      $set: {
        status: "deactive",
        deactivateReason: data.reason,
        deactivateAccountDuration: data.duration,
        deactivatedAt,
      },
      $unset: { token: 1, tokenExpiresAt: 1 },
    },
  );

  disconnectUser(userId);

  return {
    status: "deactive" as const,
    duration: data.duration,
    deactivatedAt,
  };
};

export const deleteAccount = async (userId: Types.ObjectId, data: DeleteAccountInput) => {
  const user = (await User.findById(userId).select("+password status deletedAt")) as UserDocument | null;

  if (!user) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  const isCorrect = await user.comparePassword(data.password);
  if (!isCorrect) {
    throw new AppError("incorrect_password", "Current password is incorrect.", 401);
  }

  if (user.status === "deleted") {
    throw new AppError("already_deleted", "Your account is already scheduled for deletion.", 409);
  }

  const deletedAt = new Date();

  await User.updateOne(
    { _id: userId },
    {
      $set: {
        status: "deleted",
        deleteReason: data.reason,
        deletedAt,
      },
      $unset: { token: 1, tokenExpiresAt: 1 },
    },
  );

  disconnectUser(userId);

  return { status: "deleted" as const, deletedAt };
};

export const cancelDeletion = async (userId: Types.ObjectId) => {
  const user = await User.findById(userId).select("status deletedAt");

  if (!user) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  if (user.status !== "deleted") {
    throw new AppError("not_scheduled_for_deletion", "Your account is not scheduled for deletion.", 400);
  }

  if (isDeletionExpired(user)) {
    await hardDeleteUser(user._id);
    throw new AppError("user_not_found", "User not found.", 404);
  }

  await User.updateOne({ _id: userId }, { $set: { status: "active", ...clearDeletionFields } });

  return { status: "active" as const };
};

export const logoutUser = async (userId: Types.ObjectId, sessionId?: Types.ObjectId) => {
  if (sessionId) {
    await User.updateOne(
      { _id: userId },
      {
        $unset: { token: 1, tokenExpiresAt: 1 },
        $pull: { "profile.settings.security.activeSessions": { _id: sessionId } },
      },
    );

    await User.updateOne(
      {
        _id: userId,
        "profile.settings.security.currentSessionId": sessionId,
      },
      { $set: { "profile.settings.security.currentSessionId": null } },
    );
    disconnectUser(userId);
    return;
  }

  await User.updateOne({ _id: userId }, { $unset: { token: 1, tokenExpiresAt: 1 } });
  disconnectUser(userId);
};

export const removeSession = async (userId: Types.ObjectId, sessionId: Types.ObjectId) => {
  const user = await User.findById(userId).select("profile.settings.security");

  if (!user) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  const security = user.profile.settings.security;
  const isCurrent = security.currentSessionId?.equals(sessionId) ?? false;

  const exists = security.activeSessions.some(session =>
    (session as unknown as { _id: Types.ObjectId })._id.equals(sessionId),
  );
  if (!exists) {
    throw new AppError("session_not_found", "Session not found.", 404);
  }

  // Keep the session-array pull isolated from the current-session/token
  // update so removing another device never touches the unique token field.
  const pulled = await User.updateOne(
    { _id: userId },
    { $pull: { "profile.settings.security.activeSessions": { _id: sessionId } } },
  );

  if (pulled.matchedCount === 0) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  if (isCurrent) {
    await User.updateOne(
      { _id: userId },
      {
        $set: { "profile.settings.security.currentSessionId": null },
        $unset: { token: 1, tokenExpiresAt: 1 },
      },
    );
    disconnectUser(userId);
  }

  const updated = await User.findById(userId).select(
    "profile.settings.security",
  );

  if (!updated) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  return {
    sessions: updated.profile.settings.security.activeSessions,
    loggedOut: isCurrent,
  };
};

export const getActivitySection = async (
  user: IUser,
  section: ActivitySection,
  pagination: PaginationParams,
) => {
  const result = await getPostsByIds(
    user.profile.activity[section],
    user,
    pagination
  );

  if (section !== "comments" || result.items.length === 0) {
    return result;
  }

  const postIds = result.items.map(post => post.id);
  const comments = await Comment.find({
    author: user._id,
    post: { $in: postIds },
  })
    .sort({ date: -1, _id: -1 })
    .select("post body likes dislikes");

  const latestByPost = new Map<
    string,
    { id: Types.ObjectId; body: string; likes: number; dislikes: number }
  >();

  for (const comment of comments) {
    const postId = comment.post.toString();

    if (!latestByPost.has(postId)) {
      latestByPost.set(postId, {
        id: comment._id,
        body: comment.body,
        likes: comment.likes,
        dislikes: comment.dislikes,
      });
    }
  }

  return {
    ...result,
    items: result.items.map(post => {
      const comment = latestByPost.get(post.id.toString());

      return comment ? { ...post, comment } : post;
    }),
  };
};

export const getRelationUsers = async (
  userId: Types.ObjectId,
  relation: UserRelation,
  pagination: PaginationParams,
) => {
  const user = await User.findById(userId).select(
    `profile.${relation} profile.following profile.sentFollowRequests`
  );

  if (!user) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  return paginateRelation(user, relation, pagination, user);
};

export const getPublicRelationUsers = async (
  username: string,
  relation: "followers" | "following",
  pagination: PaginationParams,
  viewer?: IUser,
) => {
  const user = await User.findOne({
    "profile.personaleInfo.username": username,
    status: { $ne: "deleted" },
  }).select(`profile.${relation} profile.settings.privacyAndVisibility.yourActivity`);

  if (!user) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  const yourActivity = user.profile.settings.privacyAndVisibility.yourActivity;

  if (user.profile.settings.privacyAndVisibility.privateAccount) {
    throw new AppError("private_account", "This user's account is private.", 403);
  }

  if (relation === "followers" && yourActivity.hideFollowers) {
    throw new AppError("followers_hidden", "This user's followers are hidden.", 403);
  }

  if (relation === "following" && yourActivity.hideFollowings) {
    throw new AppError("following_hidden", "This user's following list is hidden.", 403);
  }

  return paginateRelation(user, relation, pagination, viewer);
};

const paginateRelation = async (
  user: HydratedDocument<IUser>,
  relation: UserRelation,
  pagination: PaginationParams,
  viewer?: Pick<IUser, "profile">,
) => {
  const { page, limit } = pagination;
  const all = user.profile[relation];
  const total = all.length;
  const totalPages = Math.ceil(total / limit);
  const hasPrevPage = page > 1;
  const hasNextPage = page < totalPages;
  const followingSet = new Set(
    viewer?.profile.following.map(id => id.toString()) ?? []
  );
  const requestedSet = new Set(
    viewer?.profile.sentFollowRequests.map(item => item.user.toString()) ?? []
  );

  const start = (page - 1) * limit;
  user.profile[relation] = all.slice(start, start + limit);

  await User.populate(user, {
    path: `profile.${relation}`,
    select: "profile.personaleInfo.username profile.personaleInfo.avatar",
  });

  const users = user.profile[relation] as unknown as {
    _id: Types.ObjectId;
    profile: {
      personaleInfo: { username: string; avatar?: string };
    };
  }[];

  return {
    items: users.map(item => {
      const id = item._id.toString();
      const isFollowing = followingSet.has(id);

      return {
        id: item._id,
        username: item.profile.personaleInfo.username,
        avatar: item.profile.personaleInfo.avatar ?? "",
        isFollowing,
        isRequested: !isFollowing && requestedSet.has(id),
      };
    }),
    meta: { page, limit, total, totalPages, hasNextPage, hasPrevPage },
  };
};

export const addFollowing = async (userId: Types.ObjectId, targetId: Types.ObjectId) => {
  if (userId.equals(targetId)) {
    throw new AppError("invalid_action", "You cannot follow yourself.", 400);
  }

  const target = await User.findById(targetId).select("profile.settings.privacyAndVisibility.privateAccount");
  if (!target) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  const targetBlockedMe = await User.exists({
    _id: targetId,
    "profile.blocked": userId,
  });
  if (targetBlockedMe) {
    throw new AppError("blocked_by_user", "You cannot follow this user.", 403);
  }

  const iBlockedTarget = await User.exists({
    _id: userId,
    "profile.blocked": targetId,
  });
  if (iBlockedTarget) {
    throw new AppError("user_is_blocked", "Unblock this user to follow them.", 403);
  }

  if (target.profile.settings.privacyAndVisibility.privateAccount) {
    const [requestResult] = await Promise.all([
      User.updateOne(
        { _id: targetId, "profile.followRequests.user": { $ne: userId } },
        {
          $addToSet: {
            "profile.followRequests": { user: userId, createdAt: new Date() },
          },
        },
      ),
      User.updateOne(
        { _id: userId, "profile.sentFollowRequests.user": { $ne: targetId } },
        {
          $addToSet: {
            "profile.sentFollowRequests": { user: targetId, createdAt: new Date() },
          },
        },
      ),
    ]);

    if (requestResult.modifiedCount > 0) {
      await createNotification({
        recipientId: targetId,
        actorId: userId,
        type: "follow_request",
      });
    }

    return {
      id: targetId,
      isFollowing: false,
      requested: true,
      isRequested: true,
    };
  }

  const [followResult] = await Promise.all([
    User.updateOne({ _id: userId }, { $addToSet: { "profile.following": targetId } }),
    User.updateOne({ _id: targetId }, { $addToSet: { "profile.followers": userId } }),
  ]);

  if (followResult.modifiedCount > 0) {
    await createNotification({
      recipientId: targetId,
      actorId: userId,
      type: "follow",
    });
  }

  return {
    id: targetId,
    isFollowing: true,
    requested: false,
    isRequested: false,
  };
};

export const removeFollowing = async (userId: Types.ObjectId, targetId: Types.ObjectId) => {
  const wasFollowing = await User.exists({
    _id: userId,
    "profile.following": targetId,
  });
  const hadPendingRequest = await User.exists({
    _id: userId,
    "profile.sentFollowRequests.user": targetId,
  });

  await Promise.all([
    User.updateOne(
      { _id: userId },
      {
        $pull: {
          "profile.following": targetId,
          "profile.sentFollowRequests": { user: targetId },
        },
      },
    ),
    User.updateOne(
      { _id: targetId },
      {
        $pull: {
          "profile.followers": userId,
          "profile.followRequests": { user: userId },
        },
      },
    ),
  ]);

  if (hadPendingRequest) {
    await deleteUnreadFollowRequestNotification(targetId, userId);
  }

  if (wasFollowing) {
    await createNotification({
      recipientId: targetId,
      actorId: userId,
      type: "unfollow",
    });
  }

  return {
    id: targetId,
    isFollowing: false,
    requested: false,
    isRequested: false,
  };
};

export const removeFollower = async (userId: Types.ObjectId, followerId: Types.ObjectId) => {
  if (userId.equals(followerId)) {
    throw new AppError("invalid_action", "You cannot remove yourself as a follower.", 400);
  }

  const wasFollower = await User.exists({
    _id: userId,
    "profile.followers": followerId,
  });
  const hadPendingRequest = await User.exists({
    _id: userId,
    "profile.followRequests.user": followerId,
  });

  await Promise.all([
    User.updateOne(
      { _id: userId },
      {
        $pull: {
          "profile.followers": followerId,
          "profile.followRequests": { user: followerId },
        },
      },
    ),
    User.updateOne(
      { _id: followerId },
      {
        $pull: {
          "profile.following": userId,
          "profile.sentFollowRequests": { user: userId },
        },
      },
    ),
  ]);

  if (hadPendingRequest) {
    await deleteUnreadFollowRequestNotification(userId, followerId);
  }

  return { id: followerId, removed: Boolean(wasFollower) };
};

export const addBlocked = async (userId: Types.ObjectId, targetId: Types.ObjectId) => {
  if (userId.equals(targetId)) {
    throw new AppError("invalid_action", "You cannot block yourself.", 400);
  }

  const target = await User.findById(targetId).select("_id");
  if (!target) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  await Promise.all([
    User.updateOne(
      { _id: userId },
      {
        $addToSet: { "profile.blocked": targetId },
        $pull: {
          "profile.following": targetId,
          "profile.followers": targetId,
          "profile.followRequests": { user: targetId },
          "profile.sentFollowRequests": { user: targetId },
        },
      },
    ),
    User.updateOne(
      { _id: targetId },
      {
        $pull: {
          "profile.following": userId,
          "profile.followers": userId,
          "profile.followRequests": { user: userId },
          "profile.sentFollowRequests": { user: userId },
        },
      },
    ),
    deleteNotificationsBetweenUsers(userId, targetId),
  ]);

  return { id: targetId, isBlocked: true };
};

export const removeBlocked = async (userId: Types.ObjectId, targetId: Types.ObjectId) => {
  await User.updateOne({ _id: userId }, { $pull: { "profile.blocked": targetId } });

  return { id: targetId, isBlocked: false };
};

export const addMuted = async (userId: Types.ObjectId, targetId: Types.ObjectId) => {
  if (userId.equals(targetId)) {
    throw new AppError("invalid_action", "You cannot mute yourself.", 400);
  }

  const target = await User.findById(targetId).select("_id");
  if (!target) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  await User.updateOne({ _id: userId }, { $addToSet: { "profile.muted": targetId } });

  return { id: targetId, isMuted: true };
};

export const removeMuted = async (userId: Types.ObjectId, targetId: Types.ObjectId) => {
  await User.updateOne({ _id: userId }, { $pull: { "profile.muted": targetId } });

  return { id: targetId, isMuted: false };
};

export const getFollowRequests = async (userId: Types.ObjectId, pagination: PaginationParams) => {
  const user = await User.findById(userId).select("profile.followRequests");

  if (!user) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  return paginateFollowRequests(user, "profile.followRequests", pagination);
};

export const getSentFollowRequests = async (userId: Types.ObjectId, pagination: PaginationParams) => {
  const user = await User.findById(userId).select("profile.sentFollowRequests");

  if (!user) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  return paginateFollowRequests(user, "profile.sentFollowRequests", pagination);
};

export const confirmFollowRequest = async (userId: Types.ObjectId, requesterId: Types.ObjectId) => {
  const me = await User.findById(userId).select("profile.followRequests");

  if (!me) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  const request = me.profile.followRequests.some(item => item.user.equals(requesterId));
  if (!request) {
    throw new AppError("request_not_found", "Follow request not found.", 404);
  }

  const requester = await User.findById(requesterId).select("_id");
  if (!requester) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  await Promise.all([
    User.updateOne(
      { _id: requesterId },
      {
        $addToSet: { "profile.following": userId },
        $pull: { "profile.sentFollowRequests": { user: userId } },
      },
    ),
    User.updateOne(
      { _id: userId },
      {
        $addToSet: { "profile.followers": requesterId },
        $pull: { "profile.followRequests": { user: requesterId } },
      },
    ),
    deleteUnreadFollowRequestNotification(userId, requesterId),
  ]);

  await createNotification({
    recipientId: requesterId,
    actorId: userId,
    type: "follow_request_confirmation",
  });

  return { id: requesterId, isFollowing: true };
};

export const deleteFollowRequest = async (userId: Types.ObjectId, otherUserId: Types.ObjectId) => {
  await Promise.all([
    User.updateOne(
      { _id: userId },
      {
        $pull: {
          "profile.followRequests": { user: otherUserId },
          "profile.sentFollowRequests": { user: otherUserId },
        },
      },
    ),
    User.updateOne(
      { _id: otherUserId },
      {
        $pull: {
          "profile.followRequests": { user: userId },
          "profile.sentFollowRequests": { user: userId },
        },
      },
    ),
    deleteUnreadFollowRequestNotificationsBetweenUsers(userId, otherUserId),
  ]);

  return { id: otherUserId, removed: true };
};

const paginateFollowRequests = async (
  user: HydratedDocument<IUser>,
  path: "profile.followRequests" | "profile.sentFollowRequests",
  pagination: PaginationParams,
) => {
  const { page, limit } = pagination;
  const all = path === "profile.followRequests" ? user.profile.followRequests : user.profile.sentFollowRequests;
  const total = all.length;
  const totalPages = Math.ceil(total / limit);
  const hasPrevPage = page > 1;
  const hasNextPage = page < totalPages;

  const start = (page - 1) * limit;
  const pageItems = all.slice(start, start + limit);

  if (path === "profile.followRequests") {
    user.profile.followRequests = pageItems;
  } else {
    user.profile.sentFollowRequests = pageItems;
  }

  await User.populate(user, {
    path: `${path}.user`,
    select: "profile.personaleInfo.username profile.personaleInfo.avatar",
  });

  const items = (path === "profile.followRequests"
    ? user.profile.followRequests
    : user.profile.sentFollowRequests) as unknown as {
    user: {
      _id: Types.ObjectId;
      profile: { personaleInfo: { username: string; avatar?: string } };
    };
    createdAt: Date;
  }[];

  return {
    items: items.map(item => ({
      id: item.user._id,
      username: item.user.profile.personaleInfo.username,
      avatar: item.user.profile.personaleInfo.avatar ?? "",
      createdAt: item.createdAt,
    })),
    meta: { page, limit, total, totalPages, hasNextPage, hasPrevPage },
  };
};

type SearchUserRow = {
  _id: Types.ObjectId;
  profile: {
    personaleInfo: {
      name: string;
      username: string;
      avatar?: string;
    };
  };
};

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildUserMatchScore = (field: string, normalizedQuery: string) => ({
  $cond: [
    { $eq: [field, normalizedQuery] },
    3,
    {
      $cond: [
        { $eq: [{ $indexOfCP: [field, normalizedQuery] }, 0] },
        2,
        { $cond: [{ $gte: [{ $indexOfCP: [field, normalizedQuery] }, 0] }, 1, 0] },
      ],
    },
  ],
});

export const searchUsers = async (
  query: SearchUsersQuery,
  viewer?: IUser,
) => {
  const { page, limit, q } = query;

  if (q.length === 0) {
    return { items: [], meta: buildMeta(page, limit, 0) };
  }

  const normalizedQuery = q.toLowerCase();
  const pattern = new RegExp(escapeRegex(q), "i");
  const excludedIds: Types.ObjectId[] = [];

  if (viewer) {
    excludedIds.push(viewer._id, ...viewer.profile.blocked);
  }

  const filter: Record<string, unknown> = {
    status: "active",
    _id: { $nin: excludedIds },
    $or: [
      { "profile.personaleInfo.username": { $regex: pattern } },
      { "profile.personaleInfo.name": { $regex: pattern } },
    ],
  };

  if (viewer) {
    filter["profile.blocked"] = { $ne: viewer._id };
  }

  const viewerFollowing = viewer ? viewer.profile.following : [];
  const viewerFollowers = viewer ? viewer.profile.followers : [];
  const followScore = viewer
    ? {
        $add: [
          { $cond: [{ $in: ["$_id", viewerFollowing] }, 1, 0] },
          { $cond: [{ $in: ["$_id", viewerFollowers] }, 1, 0] },
        ],
      }
    : 0;

  const [total, users] = await Promise.all([
    User.countDocuments(filter),
    User.aggregate<SearchUserRow>([
      { $match: filter },
      {
        $addFields: {
          _username: { $toLower: "$profile.personaleInfo.username" },
          _name: { $toLower: "$profile.personaleInfo.name" },
        },
      },
      {
        $addFields: {
          _usernameScore: buildUserMatchScore("$_username", normalizedQuery),
          _nameScore: buildUserMatchScore("$_name", normalizedQuery),
          _followScore: followScore,
        },
      },
      {
        $addFields: {
          _matchScore: { $add: [{ $multiply: ["$_usernameScore", 10] }, "$_nameScore"] },
        },
      },
      { $sort: { _matchScore: -1, _followScore: -1, createdAt: -1, _id: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      {
        $project: {
          _id: 1,
          "profile.personaleInfo.name": 1,
          "profile.personaleInfo.username": 1,
          "profile.personaleInfo.avatar": 1,
        },
      },
    ]),
  ]);

  const followingSet = new Set(
    viewer ? viewer.profile.following.map(id => id.toString()) : [],
  );
  const requestedSet = new Set(
    viewer
      ? viewer.profile.sentFollowRequests.map(item => item.user.toString())
      : [],
  );

  const items = users.map(user => {
    const id = user._id.toString();
    const isFollowing = followingSet.has(id);

    return {
      id: user._id,
      name: user.profile.personaleInfo.name,
      username: user.profile.personaleInfo.username,
      avatar: user.profile.personaleInfo.avatar ?? "",
      isFollowing,
      isRequested: !isFollowing && requestedSet.has(id),
    };
  });

  return { items, meta: buildMeta(page, limit, total) };
};

const buildMeta = (page: number, limit: number, total: number) => {
  const totalPages = Math.ceil(total / limit);

  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

export const getProfile = async (user: IUser, query: ProfileQuery) => {
  const { page, limit, order } = query;
  const posts = await getPostsByIds(
    user.profile.posts,
    user,
    { page, limit },
    order
  );

  return {
    profile: {
      name: user.profile.personaleInfo.name,
      username: user.profile.personaleInfo.username,
      bio: user.profile.personaleInfo.bio ?? "",
      avatar: user.profile.personaleInfo.avatar ?? "",
      country: user.profile.personalDetails.country,
      gender: user.profile.personalDetails.gender,
      hideGender:
        user.profile.settings.privacyAndVisibility.yourInformation.hideGender,
      hideAge:
        user.profile.settings.privacyAndVisibility.yourInformation.hideAge,
      age: calculateAge(user.profile.personalDetails.dateOfBirth),
      createdAt: user.createdAt,
      formerUsernames: user.profile.personaleInfo.formerUsernames,
      followersCount: user.profile.followers.length,
      followingCount: user.profile.following.length,
      postsCount: posts.meta.total,
      posts: posts.items,
    },
    meta: posts.meta,
  };
};

export const getPublicProfile = async (
  username: string,
  viewer: IUser | undefined,
  query: ProfileQuery,
) => {
  const { page, limit, order } = query;
  const pagination = { page, limit };
  const user = await User.findOne({
    "profile.personaleInfo.username": username,
    status: { $ne: "deleted" },
  }).select(
    "profile.personaleInfo profile.personalDetails profile.posts profile.activity profile.followers profile.following profile.followRequests profile.settings.privacyAndVisibility createdAt",
  );

  if (!user) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  const privacy = user.profile.settings.privacyAndVisibility;
  const isPrivate = privacy.privateAccount;

  const hidePosts = isPrivate;
  const hideFormerUsernames = isPrivate || privacy.accountStatus.hideFormerUsernames;
  // Public profile views should always reflect how visitors see the account,
  // even when the owner is the one previewing it.
  const contentViewer =
    viewer && viewer._id.equals(user._id) ? undefined : viewer;

  const [posts, likes, dislikes] = await Promise.all([
    hidePosts
      ? Promise.resolve(null)
      : getPostsByIds(user.profile.posts, contentViewer, pagination, order),
    isPrivate
      ? Promise.resolve(null)
      : getPostsByIds(
          user.profile.activity.likes,
          contentViewer,
          pagination,
          order
        ),
    isPrivate
      ? Promise.resolve(null)
      : getPostsByIds(
          user.profile.activity.dislikes,
          contentViewer,
          pagination,
          order
        ),
  ]);

  return {
    profile: {
      id: user._id,
      name: user.profile.personaleInfo.name,
      username: user.profile.personaleInfo.username,
      avatar: user.profile.personaleInfo.avatar ?? "",
      bio: user.profile.personaleInfo.bio ?? "",
      isPrivate,
      isFollowing: viewer
        ? user.profile.followers.some(id => id.equals(viewer._id))
        : false,
      isRequested: viewer
        ? user.profile.followRequests.some(item =>
            item.user.equals(viewer._id)
          )
        : false,
      followsViewer: viewer
        ? user.profile.following.some(id => id.equals(viewer._id))
        : false,
      country:
        isPrivate || privacy.accountStatus.hideAccountLocation
          ? null
          : user.profile.personalDetails.country,
      createdAt:
        isPrivate || privacy.accountStatus.hideAccountCreationDate
          ? null
          : user.createdAt,
      age:
        isPrivate || privacy.yourInformation.hideAge
          ? null
          : calculateAge(user.profile.personalDetails.dateOfBirth),
      gender:
        isPrivate || privacy.yourInformation.hideGender
          ? null
          : user.profile.personalDetails.gender,
      hideGender: isPrivate || privacy.yourInformation.hideGender,
      hideAge: isPrivate || privacy.yourInformation.hideAge,
      followersCount:
        isPrivate || privacy.yourActivity.hideFollowers
          ? null
          : user.profile.followers.length,
      followingCount:
        isPrivate || privacy.yourActivity.hideFollowings
          ? null
          : user.profile.following.length,
      formerUsernamesCount: hideFormerUsernames
        ? null
        : user.profile.personaleInfo.formerUsernames.length,
      posts,
      likes,
      dislikes,
    },
  };
};

export const getPublicFormerUsernames = async (
  username: string,
  pagination: PaginationParams,
) => {
  const user = await User.findOne({
    "profile.personaleInfo.username": username,
    status: { $ne: "deleted" },
  }).select(
    "profile.personaleInfo.formerUsernames profile.settings.privacyAndVisibility",
  );

  if (!user) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  const privacy = user.profile.settings.privacyAndVisibility;

  if (privacy.privateAccount || privacy.accountStatus.hideFormerUsernames) {
    throw new AppError(
      "former_usernames_hidden",
      "This user's former usernames are hidden.",
      403,
    );
  }

  return paginateList(user.profile.personaleInfo.formerUsernames, pagination);
};

const paginateList = <T>(all: T[], pagination: PaginationParams) => {
  const { page, limit } = pagination;
  const total = all.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;

  return {
    items: all.slice(start, start + limit),
    meta: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};

const calculateAge = (dateOfBirth: Date) => {
  const millisecondsInYear = 365.25 * 24 * 60 * 60 * 1000;
  return Math.floor((Date.now() - dateOfBirth.getTime()) / millisecondsInYear);
};

export const updateProfile = async (userId: Types.ObjectId, data: UpdateProfileInput) => {
  const user = await User.findById(userId).select("profile.personaleInfo profile.personalDetails.country");

  if (!user) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  const update: Record<string, unknown> = {};

  if (data.name !== undefined) {
    update["profile.personaleInfo.name"] = data.name;
  }
  if (data.bio !== undefined) {
    update["profile.personaleInfo.bio"] = data.bio;
  }
  if (data.country !== undefined) {
    update["profile.personalDetails.country"] = data.country;
  }

  if (data.username !== undefined) {
    const currentUsername = user.profile.personaleInfo.username;

    if (data.username !== currentUsername) {
      const existingUsername = await User.findOne({
        "profile.personaleInfo.username": data.username,
        _id: { $ne: userId },
      });
      if (existingUsername) {
        throw new AppError("username_already_exist", "Username already exists.", 409);
      }

      update["profile.personaleInfo.username"] = data.username;
      update["profile.personaleInfo.formerUsernames"] = [
        ...user.profile.personaleInfo.formerUsernames,
        currentUsername,
      ];
      update["profile.personaleInfo.usernameChangeCount"] = user.profile.personaleInfo.usernameChangeCount + 1;
    }
  }

  let updated = user;
  if (Object.keys(update).length > 0) {
    const result = await User.findByIdAndUpdate(
      userId,
      { $set: update },
      { returnDocument: "after", runValidators: true },
    ).select("profile.personaleInfo profile.personalDetails.country");

    if (!result) {
      throw new AppError("user_not_found", "User not found.", 404);
    }

    updated = result;
  }

  return {
    name: updated.profile.personaleInfo.name,
    username: updated.profile.personaleInfo.username,
    avatar: updated.profile.personaleInfo.avatar ?? "",
    bio: updated.profile.personaleInfo.bio ?? "",
    country: updated.profile.personalDetails.country,
    usernameChangeCount: updated.profile.personaleInfo.usernameChangeCount,
    formerUsernames: updated.profile.personaleInfo.formerUsernames,
  };
};

export const getSettingsSection = async (userId: Types.ObjectId, section: SettingsSection) => {
  const user = await User.findById(userId).select(`profile.settings.${section}`);

  if (!user) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  return user.profile.settings[section];
};

export const updateSettingsSection = async (
  userId: Types.ObjectId,
  section: SettingsSection,
  data: Record<string, unknown>,
) => {
  // A private account forces every other privacy switch on, so nothing leaks
  // through a sub-setting that was left off. Keep them locked while the
  // account remains private too, even if a client sends a sub-setting update.
  if (section === "privacyAndVisibility") {
    let shouldLockPrivacy = data.privateAccount === true;

    if (data.privateAccount !== false && !shouldLockPrivacy) {
      const current = await User.findById(userId).select(
        "profile.settings.privacyAndVisibility.privateAccount",
      );
      shouldLockPrivacy = Boolean(
        current?.profile.settings.privacyAndVisibility.privateAccount,
      );
    }

    if (shouldLockPrivacy) {
      data = {
        ...data,
        yourInformation: { hideAge: true, hideGender: true },
        accountStatus: {
          hideAccountCreationDate: true,
          hideAccountLocation: true,
          hideFormerUsernames: true,
        },
        yourActivity: {
          hideFollowers: true,
          hideFollowings: true,
        },
      };
    }
  }

  const update = flattenPaths(`profile.settings.${section}`, data);

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: update },
    { returnDocument: "after", runValidators: true },
  ).select(`profile.settings.${section}`);

  if (!user) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  if (section === "messages") {
    try {
      if (typeof data.activeStatus === "boolean") {
        await syncUserActiveStatus(userId, data.activeStatus);
      }
      if (typeof data.readReceipts === "boolean") {
        await notifyChatReadReceiptsChanged(userId);
      }
      if (data.typingIndicator === false) {
        await notifyChatTypingStopped(userId);
      }
    } catch (error) {
      console.error("[settings] Failed to sync message settings:", error);
    }
  }

  return user.profile.settings[section];
};

const flattenPaths = (prefix: string, value: unknown): Record<string, unknown> => {
  if (value === null || typeof value !== "object" || value instanceof Date || Array.isArray(value)) {
    return { [prefix]: value };
  }

  const out: Record<string, unknown> = {};

  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    Object.assign(out, flattenPaths(`${prefix}.${key}`, item));
  }

  return out;
};

// helpers
const createUserFromPending = async (pending: IPendingUser, token: string) => {
  const sessionId = new Types.ObjectId();

  const user = new User({
    token,
    tokenExpiresAt: getRefreshExpiry(),
    email: pending.email,
    password: pending.passwordHash,
    profile: buildProfileFromPending(pending, sessionId),
    createdAt: new Date(),
  });

  (user as unknown as { skipPasswordHash: boolean }).skipPasswordHash = true;

  await user.save();
  return user;
};

const buildProfileFromPending = (pending: IPendingUser, sessionId: Types.ObjectId): AnyKeys<IUser>["profile"] => ({
  personaleInfo: {
    name: pending.name,
    username: pending.username,
    usernameChangeCount: 0,
    formerUsernames: [],
    avatar: pending.avatar ?? "",
    bio: "",
  },
  personalDetails: {
    gender: pending.gender,
    country: pending.country,
    dateOfBirth: pending.dateOfBirth,
  },
  muted: [],
  blocked: [],
  settings: {
    general: {
      theme: "system",
      language: "system",
    },
    notifications: {
      enable: true,
      yourContent: {
        postLikes: true,
        postDislikes: true,
        postComments: true,
        postSaves: true,
      },
      followerActivity: {
        newFollowers: true,
        unfollows: true,
        followRequestConfirmation: true,
      },
      logs: {
        logins: true,
      },
    },
    security: {
      activeSessions: [
        {
          _id: sessionId,
          device: pending.session.device,
          browser: pending.session.browser,
          location: pending.session.location,
          date: pending.session.date,
        },
      ],
      currentSessionId: sessionId,
      passwordLastChange: new Date(),
    },
    privacyAndVisibility: {
      privateAccount: false,
      yourInformation: {
        hideAge: false,
        hideGender: false,
      },
      accountStatus: {
        hideAccountCreationDate: false,
        hideAccountLocation: false,
        hideFormerUsernames: false,
      },
      yourActivity: {
        hideFollowers: false,
        hideFollowings: false,
      },
    },
    messages: {
      activeStatus: true,
      readReceipts: true,
      typingIndicator: true,
    },
    data: {
      storageAndData: {
        fullStorage: DATA_STORAGE,
        usedStorage: 0,
      },
      cookies: "accept_all",
    },
  },
  activity: {
    comments: [],
    saved: [],
    likes: [],
    dislikes: [],
  },
  posts: [],
  followers: [],
  following: [],
  followRequests: [],
  sentFollowRequests: [],
});

export const toPublicUser = (user: IUser): PublicUser => {
  return {
    _id: user._id,
    email: user.email,
    profile: user.profile,
    status: user.status,
  };
};
