import { Schema, model } from "mongoose";
import type { CountriesIsoCode } from "./user.types.ts";

export interface IPendingUser {
  name: string;
  username: string;
  email: string;
  passwordHash: string;
  codeHash: string;
  attempts: number;
  createdAt: Date;
  avatar?: string;
  gender: "male" | "female" | "prefer_not_to_say";
  country: CountriesIsoCode;
  dateOfBirth: Date;
  session: {
    device: "phone" | "computer" | "unknown";
    browser: string | null;
    location: string | null;
    date: Date | null;
  };
}

const pendingUserSchema = new Schema<IPendingUser>({
  name: { type: String, required: true },
  username: { type: String, required: true, trim: true, lowercase: true },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  passwordHash: { type: String, required: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now, expires: 600 },
  avatar: { type: String, default: "" },
  gender: {
    type: String,
    enum: ["male", "female", "prefer_not_to_say"],
    default: "prefer_not_to_say",
  },
  country: { type: String, required: true },
  dateOfBirth: { type: Date, required: true },
  session: {
    device: {
      type: String,
      enum: ["phone", "computer", "unknown"],
      required: true,
      default: "unknown",
    },
    browser: { type: String, default: null },
    location: { type: String, default: null },
    date: { type: Date, default: null },
  },
});

export const PendingUser = model<IPendingUser>("PendingUser", pendingUserSchema);
