import type { Types } from "mongoose";

export type CommentReactionType = "like" | "dislike";

export interface IComment {
  _id: Types.ObjectId;
  post: Types.ObjectId;
  author: Types.ObjectId;
  /** Null for top-level comments; the top-level comment id for replies. */
  parent: Types.ObjectId | null;
  date: Date;
  body: string;
  isEdited: boolean;
  likes: number;
  dislikes: number;
  /** Reply ids. Only populated on top-level comments. */
  replies: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ICommentReaction {
  _id: Types.ObjectId;
  comment: Types.ObjectId;
  user: Types.ObjectId;
  type: CommentReactionType;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICommentReport {
  _id: Types.ObjectId;
  comment: Types.ObjectId;
  reporter: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
