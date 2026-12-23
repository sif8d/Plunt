import { Schema, model } from "mongoose";

import { REPORT_REASONS } from "../../constants/report.constants.ts";
import type { IPostReport } from "./post.types.ts";

const postReportSchema = new Schema<IPostReport>(
  {
    post: {
      type: Schema.Types.ObjectId,
      ref: "Post",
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
  },
  { timestamps: true }
);

postReportSchema.index({ post: 1, reporter: 1 }, { unique: true });

export const PostReport = model<IPostReport>("PostReport", postReportSchema);
