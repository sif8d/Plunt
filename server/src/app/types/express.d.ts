import type { Request } from "express";
import type { IUser } from "../modules/user/user.types.ts";

declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}
