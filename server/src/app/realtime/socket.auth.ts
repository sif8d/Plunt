import type { Socket } from "socket.io";

import { authenticateAccessToken } from "../modules/user/accessToken.ts";
import type { UserDocument } from "../modules/user/user.types.ts";

export const extractSocketToken = (socket: Socket): string | null => {
  const auth = socket.handshake.auth as { token?: unknown } | undefined;

  if (typeof auth?.token === "string" && auth.token.trim()) {
    return auth.token.trim();
  }

  const header = socket.handshake.headers.authorization;

  if (typeof header === "string" && header.startsWith("Bearer ")) {
    const token = header.slice("Bearer ".length).trim();
    return token || null;
  }

  return null;
};

export const authenticateSocketToken = (
  token: string
): Promise<{ user: UserDocument; expiresAt: Date | null }> =>
  authenticateAccessToken(token);
