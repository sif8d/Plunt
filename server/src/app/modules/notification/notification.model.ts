import { Schema, model } from "mongoose";

import { NOTIFICATION_KINDS, type INotification } from "./notification.type.ts";

const notificationSchema = new Schema<INotification>(
  {
    recipient: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    actor: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    type: {
      type: String,
      enum: NOTIFICATION_KINDS,
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    excerpt: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000,
    },
    targetUrl: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },
    post: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      default: null,
      index: true,
    },
    comment: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
      index: true,
    },
    readAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, createdAt: -1, _id: -1 });
notificationSchema.index({ recipient: 1, readAt: 1 });
notificationSchema.index({
  recipient: 1,
  actor: 1,
  type: 1,
  post: 1,
  comment: 1,
  readAt: 1,
});

export const Notification = model<INotification>(
  "Notification",
  notificationSchema
);
