import type { NextFunction, Request, Response } from "express";
import { Types } from "mongoose";

import { AppError } from "../../errors/appError.ts";
import { rateLimit } from "../../../utils/rateLimiter.ts";
import * as userService from "./user.service.ts";
import type { UserRelation } from "./user.types.ts";
import {
  activitySectionSchema,
  paginationParamsSchema,
  profileQuerySchema,
  searchUsersQuerySchema,
  usernameAvailabilityQuerySchema,
  sessionIdParamsSchema,
  settingsSectionSchema,
  updateDataSettingsSchema,
  updateGeneralSettingsSchema,
  updateMessagesSettingsSchema,
  updateNotificationsSettingsSchema,
  updatePrivacySettingsSchema,
  updateSecuritySettingsSchema,
  userIdParamsSchema,
  usernameParamsSchema,
} from "./user.validation.ts";

export const checkUsernameAvailability = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const query = usernameAvailabilityQuerySchema.safeParse(req.query);

    if (!query.success) {
      next(query.error);
      return;
    }

    const result = await userService.checkUsernameAvailability(
      query.data.username
    );
    res.status(200).json({ message: "success", data: result });
  } catch (err) {
    next(err);
  }
};

export const registerUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const result = await userService.registerUser(req.body);
    res.status(200).json({
      message: "Verification code sent.",
      ...(result.devCode ? { devCode: result.devCode } : {}),
    });
  } catch (err) {
    next(err);
  }
};

export const verifyEmail = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { user, token, accessToken, sessionId } = await userService.verifyEmail(req.body);
    res.status(201).json({ token, accessToken, user, sessionId });
  } catch (err) {
    next(err);
  }
};

export const resendCode = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const ip = req.ip ?? "unknown";
    const email = (req.body as { email: string }).email;

    if (!rateLimit(`ip:${ip}`) || !rateLimit(`email:${email}`)) {
      throw new AppError(
        "too_many_requests",
        "Too many requests. Try again later.",
        429
      );
    }

    const result = await userService.resendCode(req.body);
    res.status(200).json({
      message: "Verification code sent.",
      ...(result.devCode ? { devCode: result.devCode } : {}),
    });
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    await userService.forgotPassword(req.body);
    res.status(200).json({
      message: "If this email is registered, a reset code has been sent.",
    });
  } catch (err) {
    next(err);
  }
};

export const resendForgotCode = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const ip = req.ip ?? "unknown";
    const email = (req.body as { email: string }).email;

    if (!rateLimit(`ip:${ip}`) || !rateLimit(`email:${email}`)) {
      throw new AppError(
        "too_many_requests",
        "Too many requests. Try again later.",
        429
      );
    }

    await userService.resendForgotCode(req.body);
    res.status(200).json({ message: "Verification code sent." });
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    await userService.resetPassword(req.body);
    res.status(200).json({ message: "Password reset successfully." });
  } catch (err) {
    next(err);
  }
};

export const changePassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const result = await userService.changePassword(req.user._id, req.body);
    res.status(200).json({ message: "success", data: result });
  } catch (err) {
    next(err);
  }
};

export const requestEmailChange = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const ip = req.ip ?? "unknown";
    if (
      !rateLimit(`ip:${ip}`) ||
      !rateLimit(`change-email:${req.user._id.toString()}`)
    ) {
      throw new AppError(
        "too_many_requests",
        "Too many requests. Try again later.",
        429
      );
    }

    await userService.requestEmailChange(req.user._id, req.body);
    res.status(200).json({ message: "Verification code sent." });
  } catch (err) {
    next(err);
  }
};

export const verifyCurrentEmailCode = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    await userService.verifyCurrentEmailCode(req.user._id, req.body);
    res.status(200).json({ message: "Code sent to your new email." });
  } catch (err) {
    next(err);
  }
};

export const resendCurrentEmailCode = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const ip = req.ip ?? "unknown";
    if (
      !rateLimit(`ip:${ip}`) ||
      !rateLimit(`change-email:${req.user._id.toString()}`)
    ) {
      throw new AppError(
        "too_many_requests",
        "Too many requests. Try again later.",
        429
      );
    }

    await userService.resendCurrentEmailCode(req.user._id);
    res.status(200).json({ message: "Verification code sent." });
  } catch (err) {
    next(err);
  }
};

export const resendNewEmailCode = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const ip = req.ip ?? "unknown";
    if (
      !rateLimit(`ip:${ip}`) ||
      !rateLimit(`change-email:${req.user._id.toString()}`)
    ) {
      throw new AppError(
        "too_many_requests",
        "Too many requests. Try again later.",
        429
      );
    }

    await userService.resendNewEmailCode(req.user._id);
    res.status(200).json({ message: "Verification code sent." });
  } catch (err) {
    next(err);
  }
};

export const verifyNewEmailCode = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const result = await userService.verifyNewEmailCode(req.user._id, req.body);
    res.status(200).json({ message: "success", data: result });
  } catch (err) {
    next(err);
  }
};

export const loginUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await userService.loginUser(req.body);

    if (result.deleted) {
      res.status(200).json({
        token: result.token,
        accessToken: result.accessToken,
        status: result.status,
        deletedAt: result.deletedAt,
        message: "Your account is scheduled for deletion.",
      });
      return;
    }

    if (result.deactivated) {
      res.status(403).json({
        status: result.status,
        duration: result.duration,
        deactivatedAt: result.deactivatedAt,
        message: "Your account has been deactivated.",
      });
      return;
    }

    res.status(200).json({
      message: "success",
      data: {
        ...result.user,
        token: result.token,
        accessToken: result.accessToken,
        sessionId: result.sessionId,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const refreshAccessToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const result = await userService.refreshAccessToken(req.body.token);
    res.status(200).json({ message: "success", data: result });
  } catch (err) {
    next(err);
  }
};

export const deactivateAccount = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const result = await userService.deactivateAccount(req.user._id, req.body);
    res.status(200).json({ message: "success", data: result });
  } catch (err) {
    next(err);
  }
};

export const deleteAccount = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const result = await userService.deleteAccount(req.user._id, req.body);
    res.status(200).json({ message: "success", data: result });
  } catch (err) {
    next(err);
  }
};

export const logoutUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const body = req.body as { sessionId?: string };
    const sessionId = body.sessionId
      ? new Types.ObjectId(body.sessionId)
      : undefined;

    await userService.logoutUser(req.user._id, sessionId);
    res.status(200).json({ message: "success" });
  } catch (err) {
    next(err);
  }
};

export const cancelDeletion = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const result = await userService.cancelDeletion(req.user._id);
    res.status(200).json({ message: "success", data: result });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    res.status(200).json({ message: "success", data: userService.toPublicUser(req.user) });
  } catch (err) {
    next(err);
  }
};

export const removeSession = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const params = sessionIdParamsSchema.safeParse(req.params);
    if (!params.success) {
      throw new AppError("invalid_id", "Invalid session id.", 400);
    }

    const result = await userService.removeSession(
      req.user._id,
      new Types.ObjectId(params.data.sessionId)
    );

    res.status(200).json({
      message: "success",
      data: result.sessions,
      loggedOut: result.loggedOut,
    });
  } catch (err) {
    next(err);
  }
};

export const getActivitySection = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const section = activitySectionSchema.safeParse(req.params.section);
    if (!section.success) {
      throw new AppError("invalid_section", "Invalid activity section.", 400);
    }

    const pagination = paginationParamsSchema.safeParse(req.query);
    if (!pagination.success) {
      next(pagination.error);
      return;
    }

    const activity = await userService.getActivitySection(
      req.user,
      section.data,
      pagination.data
    );
    res.status(200).json({
      message: "success",
      data: activity.items,
      meta: activity.meta,
    });
  } catch (err) {
    next(err);
  }
};

export const getProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const query = profileQuerySchema.safeParse(req.query);
    if (!query.success) {
      next(query.error);
      return;
    }

    const result = await userService.getProfile(req.user, query.data);
    res.status(200).json({
      message: "success",
      data: result.profile,
      meta: result.meta,
    });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const data = await userService.updateProfile(req.user._id, req.body);
    res.status(200).json({ message: "success", data });
  } catch (err) {
    next(err);
  }
};

export const getSettingsSection = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const section = settingsSectionSchema.safeParse(req.params.section);
    if (!section.success) {
      throw new AppError("invalid_section", "Invalid settings section.", 400);
    }

    const data = await userService.getSettingsSection(req.user._id, section.data);
    res.status(200).json({ message: "success", data });
  } catch (err) {
    next(err);
  }
};

const updateSettingsSchemas = {
  general: updateGeneralSettingsSchema,
  notifications: updateNotificationsSettingsSchema,
  security: updateSecuritySettingsSchema,
  privacyAndVisibility: updatePrivacySettingsSchema,
  messages: updateMessagesSettingsSchema,
  data: updateDataSettingsSchema,
} as const;

export const updateSettingsSection = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const section = settingsSectionSchema.safeParse(req.params.section);
    if (!section.success) {
      throw new AppError("invalid_section", "Invalid settings section.", 400);
    }

    const result = updateSettingsSchemas[section.data].safeParse(req.body);
    if (!result.success) {
      next(result.error);
      return;
    }

    const data = await userService.updateSettingsSection(
      req.user._id,
      section.data,
      result.data as Record<string, unknown>
    );
    res.status(200).json({ message: "success", data });
  } catch (err) {
    next(err);
  }
};

export const searchUsers = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const query = searchUsersQuerySchema.safeParse(req.query);

    if (!query.success) {
      next(query.error);
      return;
    }

    const result = await userService.searchUsers(query.data, req.user);
    res.status(200).json({
      message: "success",
      data: result.items,
      meta: result.meta,
    });
  } catch (err) {
    next(err);
  }
};

export const getPublicProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const params = usernameParamsSchema.safeParse(req.params);
    if (!params.success) {
      throw new AppError("invalid_username", "Invalid username.", 400);
    }

    const query = profileQuerySchema.safeParse(req.query);
    if (!query.success) {
      next(query.error);
      return;
    }

    const result = await userService.getPublicProfile(
      params.data.username,
      req.user,
      query.data
    );
    res.status(200).json({
      message: "success",
      data: result.profile,
    });
  } catch (err) {
    next(err);
  }
};

export const getPublicFormerUsernames = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const params = usernameParamsSchema.safeParse(req.params);
    if (!params.success) {
      throw new AppError("invalid_username", "Invalid username.", 400);
    }

    const pagination = paginationParamsSchema.safeParse(req.query);
    if (!pagination.success) {
      next(pagination.error);
      return;
    }

    const result = await userService.getPublicFormerUsernames(
      params.data.username,
      pagination.data
    );

    res.status(200).json({
      message: "success",
      data: result.items,
      meta: result.meta,
    });
  } catch (err) {
    next(err);
  }
};

export const getPublicRelationUsers =
  (relation: "followers" | "following") =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const params = usernameParamsSchema.safeParse(req.params);
      if (!params.success) {
        throw new AppError("invalid_username", "Invalid username.", 400);
      }

      const pagination = paginationParamsSchema.safeParse(req.query);
      if (!pagination.success) {
        next(pagination.error);
        return;
      }

      const result = await userService.getPublicRelationUsers(
        params.data.username,
        relation,
        pagination.data,
        req.user
      );

      res.status(200).json({
        message: "success",
        data: result.items,
        meta: result.meta,
      });
    } catch (err) {
      next(err);
    }
  };

export const getRelationUsers =
  (relation: UserRelation) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new AppError("unauthorized", "Authentication required.", 401);
      }

      const pagination = paginationParamsSchema.safeParse(req.query);
      if (!pagination.success) {
        next(pagination.error);
        return;
      }

      const result = await userService.getRelationUsers(
        req.user._id,
        relation,
        pagination.data
      );

      res.status(200).json({
        message: "success",
        data: result.items,
        meta: result.meta,
      });
    } catch (err) {
      next(err);
    }
  };

const relationMutators = {
  following: {
    add: userService.addFollowing,
    remove: userService.removeFollowing,
  },
  blocked: {
    add: userService.addBlocked,
    remove: userService.removeBlocked,
  },
  muted: {
    add: userService.addMuted,
    remove: userService.removeMuted,
  },
} as const;

export const mutateRelation =
  (relation: "following" | "blocked" | "muted", action: "add" | "remove") =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new AppError("unauthorized", "Authentication required.", 401);
      }

      const params = userIdParamsSchema.safeParse(req.params);
      if (!params.success) {
        throw new AppError("invalid_id", "Invalid user id.", 400);
      }

      const data = await relationMutators[relation][action](
        req.user._id,
        new Types.ObjectId(params.data.userId)
      );

      res.status(200).json({ message: "success", data });
    } catch (err) {
      next(err);
    }
  };

export const removeFollower = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const params = userIdParamsSchema.safeParse(req.params);
    if (!params.success) {
      throw new AppError("invalid_id", "Invalid user id.", 400);
    }

    const data = await userService.removeFollower(
      req.user._id,
      new Types.ObjectId(params.data.userId)
    );

    res.status(200).json({ message: "success", data });
  } catch (err) {
    next(err);
  }
};

export const getFollowRequests = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const pagination = paginationParamsSchema.safeParse(req.query);
    if (!pagination.success) {
      next(pagination.error);
      return;
    }

    const result = await userService.getFollowRequests(
      req.user._id,
      pagination.data
    );

    res.status(200).json({
      message: "success",
      data: result.items,
      meta: result.meta,
    });
  } catch (err) {
    next(err);
  }
};

export const getSentFollowRequests = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const pagination = paginationParamsSchema.safeParse(req.query);
    if (!pagination.success) {
      next(pagination.error);
      return;
    }

    const result = await userService.getSentFollowRequests(
      req.user._id,
      pagination.data
    );

    res.status(200).json({
      message: "success",
      data: result.items,
      meta: result.meta,
    });
  } catch (err) {
    next(err);
  }
};

export const confirmFollowRequest = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const params = userIdParamsSchema.safeParse(req.params);
    if (!params.success) {
      throw new AppError("invalid_id", "Invalid user id.", 400);
    }

    const data = await userService.confirmFollowRequest(
      req.user._id,
      new Types.ObjectId(params.data.userId)
    );

    res.status(200).json({ message: "success", data });
  } catch (err) {
    next(err);
  }
};

export const deleteFollowRequest = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const params = userIdParamsSchema.safeParse(req.params);
    if (!params.success) {
      throw new AppError("invalid_id", "Invalid user id.", 400);
    }

    const data = await userService.deleteFollowRequest(
      req.user._id,
      new Types.ObjectId(params.data.userId)
    );

    res.status(200).json({ message: "success", data });
  } catch (err) {
    next(err);
  }
};
