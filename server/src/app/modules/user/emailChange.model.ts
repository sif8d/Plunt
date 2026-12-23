import { Schema, model, type Types } from "mongoose";

export interface IEmailChange {
  user: Types.ObjectId;
  newEmail: string;
  currentCodeHash: string | null;
  newCodeHash: string | null;
  currentAttempts: number;
  newAttempts: number;
  currentCodeExpiresAt: Date | null;
  newCodeExpiresAt: Date | null;
  createdAt: Date;
}

const emailChangeSchema = new Schema<IEmailChange>({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  newEmail: { type: String, required: true, trim: true, lowercase: true },
  currentCodeHash: { type: String, default: null },
  newCodeHash: { type: String, default: null },
  currentAttempts: { type: Number, default: 0 },
  newAttempts: { type: Number, default: 0 },
  currentCodeExpiresAt: { type: Date, default: null },
  newCodeExpiresAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now, expires: 900 },
});

export const EmailChange = model<IEmailChange>(
  "EmailChange",
  emailChangeSchema
);
