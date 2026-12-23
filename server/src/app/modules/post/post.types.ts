import type { Types } from "mongoose";

import type { ReportReason } from "../../constants/report.constants.ts";

export type PostVisibility = "public" | "followers" | "private";

export type PostOrder =
  | "newest"
  | "oldest"
  | "most_liked"
  | "most_disliked"
  | "most_viewed"
  | "popular";

export interface IPost {
  _id: Types.ObjectId;
  author: Types.ObjectId;
  title: string;
  body: string;
  media: string[];
  tags: Types.ObjectId[];
  visibility: PostVisibility;
  commentsEnabled: boolean;
  savingEnabled: boolean;
  views: number;
  viewedBy: Types.ObjectId[];
  likes: Types.ObjectId[];
  dislikes: Types.ObjectId[];
  saves: Types.ObjectId[];
  comments: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IPostReport {
  _id: Types.ObjectId;
  post: Types.ObjectId;
  reporter: Types.ObjectId;
  reason: ReportReason;
  createdAt: Date;
  updatedAt: Date;
}
