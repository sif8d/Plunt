import type { Types } from "mongoose";

import type { ReportReason } from "../../constants/report.constants.ts";

export type ChatType = "direct";

export type ChatReportStatus = "pending" | "reviewed" | "dismissed";

export interface IChat {
  _id: Types.ObjectId;
  type: ChatType;
  participants: Types.ObjectId[];
  pairKey: string;
  lastMessage: Types.ObjectId | null;
  lastMessageAt: Date | null;
  lastMessagePreview: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMessageReadReceipt {
  user: Types.ObjectId;
  readAt: Date;
}

export interface IMessage {
  _id: Types.ObjectId;
  chat: Types.ObjectId;
  sender: Types.ObjectId;
  body: string;
  attachments: string[];
  replyTo: Types.ObjectId | null;
  isEdited: boolean;
  readBy: IMessageReadReceipt[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IChatReport {
  _id: Types.ObjectId;
  chat: Types.ObjectId;
  reporter: Types.ObjectId;
  reason: ReportReason;
  description: string;
  status: ChatReportStatus;
  createdAt: Date;
  updatedAt: Date;
}
