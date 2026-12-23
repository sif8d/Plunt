import { Schema, model } from "mongoose";

import type { ICommentReport } from "./comment.type.ts";

const commentReportSchema = new Schema<ICommentReport>(
  {
    comment: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      required: true,
      index: true,
    },
    reporter: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

commentReportSchema.index({ comment: 1, reporter: 1 }, { unique: true });

export const CommentReport = model<ICommentReport>(
  "CommentReport",
  commentReportSchema
);
