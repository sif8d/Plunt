import { Schema, model, type Types } from "mongoose";

export interface IPasswordReset {
  user: Types.ObjectId;
  email: string;
  codeHash: string;
  attempts: number;
  createdAt: Date;
}

const passwordResetSchema = new Schema<IPasswordReset>({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  email: { type: String, required: true, trim: true, lowercase: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now, expires: 600 },
});

export const PasswordReset = model<IPasswordReset>(
  "PasswordReset",
  passwordResetSchema
);
