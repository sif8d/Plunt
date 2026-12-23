import { Schema, model } from "mongoose";
import type { ITag } from "./tag.type.ts";

const tagSchema = new Schema<ITag>({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    maxlength: 30,
  },
  date: { type: Date, default: Date.now },
  posts: [{ type: Schema.Types.ObjectId, ref: "Post", default: [] }],
});

export const Tag = model<ITag>("Tag", tagSchema);
