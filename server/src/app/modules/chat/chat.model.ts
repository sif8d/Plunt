import { Schema, model } from "mongoose";

import type { IChat } from "./chat.type.ts";

const chatSchema = new Schema<IChat>(
  {
    type: {
      type: String,
      enum: ["direct"],
      default: "direct",
      required: true,
    },
    participants: {
      type: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
      validate: {
        validator: (value: unknown[]) => value.length === 2,
        message: "Direct chats require exactly two participants.",
      },
      required: true,
      index: true,
    },
    pairKey: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    lastMessage: {
      type: Schema.Types.ObjectId,
      ref: "Message",
      default: null,
    },
    lastMessageAt: {
      type: Date,
      default: null,
    },
    lastMessagePreview: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },
  },
  { timestamps: true }
);

chatSchema.index({ participants: 1, lastMessageAt: -1, updatedAt: -1 });

export const Chat = model<IChat>("Chat", chatSchema);
