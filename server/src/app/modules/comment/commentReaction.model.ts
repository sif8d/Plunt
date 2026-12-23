import { Schema, model } from "mongoose";
import type { ICommentReaction } from "./comment.type.ts";

const commentReactionSchema = new Schema<ICommentReaction>(
  {
    comment: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      required: true,
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["like", "dislike"],
      required: true,
    },
  },
  { timestamps: true }
);

commentReactionSchema.index({ comment: 1, user: 1 }, { unique: true });

export const CommentReaction = model<ICommentReaction>(
  "CommentReaction",
  commentReactionSchema
);
