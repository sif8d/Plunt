import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/appError.ts";
import {
  getUserFromAccessToken,
  hasActiveSession,
} from "../modules/user/accessToken.ts";
import {
  clearDeactivationFields,
  isDeactivationExpired,
} from "../modules/user/deactivation.ts";
import {
  hardDeleteUser,
  isDeletionExpired,
} from "../modules/user/deletion.ts";

/**
 * Attaches `req.user` when a valid access token belongs to an active session,
 * but always continues. Used by public endpoints that personalize output for
 * signed-in viewers (reaction flags, blocks) without requiring a login.
 */
export const optionalAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    next();
    return;
  }

  try {
    const { user } = await getUserFromAccessToken(
      header.slice("Bearer ".length)
    );

    if (user.status === "active" && hasActiveSession(user)) {
      req.user = user;
    }
  } catch {
    // Invalid/expired token: treat the request as anonymous.
  }

  next();
};

export const auth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      throw new AppError("unauthorized", "Authentication required.", 401);
    }

    const accessToken = header.slice("Bearer ".length);
    const { user } = await getUserFromAccessToken(accessToken);

    if (user.status === "deleted") {
      if (isDeletionExpired(user)) {
        await hardDeleteUser(user._id);
        throw new AppError("invalid_token", "Invalid or expired token.", 401);
      }

      // Deletion logs the user out: the short-lived access token is useless
      // until they log in again during the 48h window.
      if (!hasActiveSession(user)) {
        throw new AppError("invalid_token", "Invalid or expired token.", 401);
      }

      if (req.path !== "/me/deletion/cancel") {
        res.status(403).json({
          status: user.status,
          deletedAt: user.deletedAt,
          message: "Your account is scheduled for deletion.",
        });
        return;
      }
    } else if (user.status === "deactive") {
      if (isDeactivationExpired(user)) {
        user.status = "active";
        Object.assign(user, clearDeactivationFields);
        await user.save();

        // The opaque token is cleared on deactivation, so a fresh login is
        // required once the pause is over.
        if (!hasActiveSession(user)) {
          throw new AppError("invalid_token", "Invalid or expired token.", 401);
        }
      } else {
        res.status(403).json({
          status: user.status,
          duration: user.deactivateAccountDuration,
          deactivatedAt: user.deactivatedAt,
          message: "Your account has been deactivated.",
        });
        return;
      }
    } else if (!hasActiveSession(user)) {
      // Logout / session removal clears the opaque token, which immediately
      // revokes all short-lived access tokens for this user.
      throw new AppError("invalid_token", "Invalid or expired token.", 401);
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
