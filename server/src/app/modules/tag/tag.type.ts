import type { Types } from "mongoose";

import type { ReportReason } from "../../constants/report.constants.ts";

export interface ITag {
  _id: Types.ObjectId;
  name: string;
  date: Date;
  posts: Types.ObjectId[];
}

export type TagReportReason = ReportReason;

export type TagReportStatus = "pending" | "reviewed" | "dismissed";

export interface ITagReport {
  _id: Types.ObjectId;
  tag: Types.ObjectId;
  reporter: Types.ObjectId;
  reason: TagReportReason;
  description: string;
  status: TagReportStatus;
  createdAt: Date;
  updatedAt: Date;
}
