import { AppError } from "../../errors/appError.ts";
import { verifyToken, type VerifiedTokenPayload } from "../../utils/token.ts";
import { hardDeleteUser, isDeletionExpired } from "./deletion.ts";
import { User } from "./user.model.ts";
import type { UserDocument } from "./user.types.ts";

export const hasActiveSession = (user: {
  token?: string;
  tokenExpiresAt: Date | null;
}): boolean => {
  return (
    !!user.token &&
    !!user.tokenExpiresAt &&
    user.tokenExpiresAt.getTime() > Date.now()
  );
};

export const getUserFromAccessToken = async (
  accessToken: string
): Promise<{ user: UserDocument; payload: VerifiedTokenPayload }> => {
  let payload: VerifiedTokenPayload;

  try {
    payload = verifyToken(accessToken);
  } catch {
    throw new AppError("invalid_token", "Invalid or expired token.", 401);
  }

  const user = (await User.findById(payload.id)) as UserDocument | null;

  if (!user) {
    throw new AppError("invalid_token", "Invalid or expired token.", 401);
  }

  return { user, payload };
};

/**
 * Resolves an access token to an active account with a live session.
 * Used by Socket.IO where deleted/deactivated accounts have no access.
 */
export const authenticateAccessToken = async (
  accessToken: string
): Promise<{ user: UserDocument; expiresAt: Date | null }> => {
  const { user, payload } = await getUserFromAccessToken(accessToken);

  if (user.status === "deleted") {
    if (isDeletionExpired(user)) {
      await hardDeleteUser(user._id);
    }

    throw new AppError("invalid_token", "Invalid or expired token.", 401);
  }

  if (user.status !== "active" || !hasActiveSession(user)) {
    throw new AppError("invalid_token", "Invalid or expired token.", 401);
  }

  const expiresAt =
    typeof payload.exp === "number" ? new Date(payload.exp * 1000) : null;

  return { user, expiresAt };
};
