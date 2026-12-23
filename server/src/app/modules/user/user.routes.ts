import { Router } from "express";
import { auth, optionalAuth } from "../../middlewares/auth.ts";
import { validate } from "../../middlewares/validate.ts";
import * as userController from "./user.controller.ts";
import {
  changeEmailRequestSchema,
  changePasswordSchema,
  deactivateAccountSchema,
  deleteAccountSchema,
  forgotPasswordSchema,
  loginUserSchema,
  logoutUserSchema,
  refreshTokenSchema,
  registerUserSchema,
  resendEmailSchema,
  resetPasswordSchema,
  updateProfileSchema,
  verifyEmailCodeSchema,
  verifyEmailSchema,
} from "./user.validation.ts";

const authRouter = Router();

authRouter.get(
  "/username-availability",
  userController.checkUsernameAvailability
);
authRouter.post(
  "/register",
  validate(registerUserSchema),
  userController.registerUser
);
authRouter.post("/verify", validate(verifyEmailSchema), userController.verifyEmail);
authRouter.post(
  "/resend",
  validate(resendEmailSchema),
  userController.resendCode
);
authRouter.post(
  "/forgot-password",
  validate(forgotPasswordSchema),
  userController.forgotPassword
);
authRouter.post(
  "/forgot-password/resend",
  validate(resendEmailSchema),
  userController.resendForgotCode
);
authRouter.post(
  "/reset-password",
  validate(resetPasswordSchema),
  userController.resetPassword
);
authRouter.post("/login", validate(loginUserSchema), userController.loginUser);
authRouter.post(
  "/refresh",
  validate(refreshTokenSchema),
  userController.refreshAccessToken
);

const dataRouter = Router();

dataRouter.put(
  "/me/password",
  auth,
  validate(changePasswordSchema),
  userController.changePassword
);
dataRouter.post(
  "/me/deactivate",
  auth,
  validate(deactivateAccountSchema),
  userController.deactivateAccount
);
dataRouter.delete(
  "/me",
  auth,
  validate(deleteAccountSchema),
  userController.deleteAccount
);
dataRouter.post("/me/deletion/cancel", auth, userController.cancelDeletion);
dataRouter.post(
  "/me/email/request",
  auth,
  validate(changeEmailRequestSchema),
  userController.requestEmailChange
);
dataRouter.post(
  "/me/email/verify-current",
  auth,
  validate(verifyEmailCodeSchema),
  userController.verifyCurrentEmailCode
);
dataRouter.post(
  "/me/email/resend-current",
  auth,
  userController.resendCurrentEmailCode
);
dataRouter.post(
  "/me/email/resend-new",
  auth,
  userController.resendNewEmailCode
);
dataRouter.post(
  "/me/email/verify-new",
  auth,
  validate(verifyEmailCodeSchema),
  userController.verifyNewEmailCode
);
dataRouter.get("/me", auth, userController.getMe);
dataRouter.post("/me/logout", auth, validate(logoutUserSchema), userController.logoutUser);
dataRouter.delete("/me/sessions/:sessionId", auth, userController.removeSession);
dataRouter.get("/me/profile", auth, userController.getProfile);
dataRouter.put(
  "/me/profile",
  auth,
  validate(updateProfileSchema),
  userController.updateProfile
);
dataRouter.get("/me/activities/:section", auth, userController.getActivitySection);
dataRouter.get("/me/settings/:section", auth, userController.getSettingsSection);
dataRouter.put("/me/settings/:section", auth, userController.updateSettingsSection);
dataRouter.get("/me/muted", auth, userController.getRelationUsers("muted"));
dataRouter.get("/me/blocked", auth, userController.getRelationUsers("blocked"));
dataRouter.get("/me/followers", auth, userController.getRelationUsers("followers"));
dataRouter.get("/me/following", auth, userController.getRelationUsers("following"));
dataRouter.delete(
  "/me/followers/:userId",
  auth,
  userController.removeFollower
);

dataRouter.post(
  "/me/following/:userId",
  auth,
  userController.mutateRelation("following", "add")
);
dataRouter.delete(
  "/me/following/:userId",
  auth,
  userController.mutateRelation("following", "remove")
);
dataRouter.post(
  "/me/blocked/:userId",
  auth,
  userController.mutateRelation("blocked", "add")
);
dataRouter.delete(
  "/me/blocked/:userId",
  auth,
  userController.mutateRelation("blocked", "remove")
);
dataRouter.post(
  "/me/muted/:userId",
  auth,
  userController.mutateRelation("muted", "add")
);
dataRouter.delete(
  "/me/muted/:userId",
  auth,
  userController.mutateRelation("muted", "remove")
);

dataRouter.get("/me/follow-requests", auth, userController.getFollowRequests);
dataRouter.get(
  "/me/sent-follow-requests",
  auth,
  userController.getSentFollowRequests
);
dataRouter.post(
  "/me/follow-requests/:userId/confirm",
  auth,
  userController.confirmFollowRequest
);
dataRouter.delete(
  "/me/follow-requests/:userId",
  auth,
  userController.deleteFollowRequest
);

dataRouter.get(
  "/users/search",
  optionalAuth,
  userController.searchUsers
);
dataRouter.get(
  "/users/:username",
  optionalAuth,
  userController.getPublicProfile
);
dataRouter.get(
  "/users/:username/former-usernames",
  userController.getPublicFormerUsernames
);
dataRouter.get(
  "/users/:username/followers",
  optionalAuth,
  userController.getPublicRelationUsers("followers")
);
dataRouter.get(
  "/users/:username/following",
  optionalAuth,
  userController.getPublicRelationUsers("following")
);

export { authRouter, dataRouter };
