import { Schema, model } from "mongoose";

import { REPORT_REASONS } from "../../constants/report.constants.ts";
import type { ITagReport } from "./tag.type.ts";

const tagReportSchema = new Schema<ITagReport>(
  {
    tag: {
      type: Schema.Types.ObjectId,
      ref: "Tag",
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
    description: { type: String, default: "", trim: true, maxlength: 500 },
    status: {
      type: String,
      enum: ["pending", "reviewed", "dismissed"],
      default: "pending",
    },
  },
  { timestamps: true }
);

tagReportSchema.index({ tag: 1, reporter: 1 }, { unique: true });

export const TagReport = model<ITagReport>("TagReport", tagReportSchema);
