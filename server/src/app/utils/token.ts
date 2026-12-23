import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../../config/env.ts";

// Short-lived access token carried on every request.
export const ACCESS_TOKEN_TTL = "15m";

// Long-lived opaque "user" (refresh) token stored on the user document.
export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface TokenPayload {
  id: string;
}

export interface VerifiedTokenPayload extends TokenPayload {
  exp?: number;
}

export const signToken = (userId: string): string => {
  return jwt.sign({ id: userId } satisfies TokenPayload, JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_TTL,
    algorithm: "HS256",
  });
};

export const verifyToken = (token: string): VerifiedTokenPayload => {
  const payload = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });

  if (
    typeof payload === "string" ||
    typeof (payload as TokenPayload).id !== "string"
  ) {
    throw new Error("Invalid token payload.");
  }

  return payload as VerifiedTokenPayload;
};
