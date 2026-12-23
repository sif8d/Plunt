import { Schema, model } from "mongoose";
import type { IComment } from "./comment.type.ts";

const commentSchema = new Schema<IComment>(
  {
    post: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      required: true,
      index: true,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    parent: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
      index: true,
    },
    date: { type: Date, default: Date.now },
    body: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    isEdited: { type: Boolean, default: false },
    likes: { type: Number, default: 0, min: 0 },
    dislikes: { type: Number, default: 0, min: 0 },
    replies: [{ type: Schema.Types.ObjectId, ref: "Comment", default: [] }],
  },
  { timestamps: true }
);

commentSchema.index({ post: 1, parent: 1, date: -1 });

export const Comment = model<IComment>("Comment", commentSchema);
