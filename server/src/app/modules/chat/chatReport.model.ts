import { Schema, model } from "mongoose";

import { REPORT_REASONS } from "../../constants/report.constants.ts";
import type { IChatReport } from "./chat.type.ts";

const chatReportSchema = new Schema<IChatReport>(
  {
    chat: {
      type: Schema.Types.ObjectId,
      ref: "Chat",
      required: true,
      index: true,
    },
    reporter: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    reason: {
      type: String,
      enum: REPORT_REASONS,
      required: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },
    status: {
      type: String,
      enum: ["pending", "reviewed", "dismissed"],
      default: "pending",
    },
  },
  { timestamps: true }
);

chatReportSchema.index({ chat: 1, reporter: 1 }, { unique: true });

export const ChatReport = model<IChatReport>("ChatReport", chatReportSchema);
