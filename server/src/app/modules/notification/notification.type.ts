import type { Types } from "mongoose";

export const NOTIFICATION_KINDS = [
  "like",
  "dislike",
  "comment",
  "save",
  "follow",
  "unfollow",
  "follow_request",
  "follow_request_confirmation",
  "mention",
  "login",
] as const;

export type NotificationKind = (typeof NOTIFICATION_KINDS)[number];

export type NotificationTab =
  | "all"
  | "follows"
  | "mentions"
  | "your_content"
  | "logs";

export interface INotification {
  _id: Types.ObjectId;
  recipient: Types.ObjectId;
  actor: Types.ObjectId | null;
  type: NotificationKind;
  title: string;
  excerpt: string;
  targetUrl: string;
  post: Types.ObjectId | null;
  comment: Types.ObjectId | null;
  readAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
