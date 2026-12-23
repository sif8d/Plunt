import { Schema, model } from "mongoose";
import type { IPost } from "./post.types.ts";

const postSchema = new Schema<IPost>(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, default: "", trim: true, maxlength: 150 },
    body: { type: String, default: "", trim: true, maxlength: 5000 },
    media: {
      type: [String],
      default: [],
      validate: {
        validator: (value: string[]) => value.length <= 5,
        message: "A post can have at most 5 media items.",
      },
    },
    tags: [{ type: Schema.Types.ObjectId, ref: "Tag", default: [] }],
    visibility: {
      type: String,
      enum: ["public", "followers", "private"],
      default: "public",
      index: true,
    },
    commentsEnabled: { type: Boolean, default: true },
    savingEnabled: { type: Boolean, default: true },
    views: { type: Number, default: 0 },
    viewedBy: [{ type: Schema.Types.ObjectId, ref: "User", default: [] }],
    likes: [{ type: Schema.Types.ObjectId, ref: "User", default: [] }],
    dislikes: [{ type: Schema.Types.ObjectId, ref: "User", default: [] }],
    saves: [{ type: Schema.Types.ObjectId, ref: "User", default: [] }],
    comments: [{ type: Schema.Types.ObjectId, ref: "Comment", default: [] }],
  },
  { timestamps: true }
);

export const Post = model<IPost>("Post", postSchema);
