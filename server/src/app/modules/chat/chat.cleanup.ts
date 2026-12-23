import type { Types } from "mongoose";

import { deleteOwnedMediaUrls } from "../media/media.service.ts";
import { Chat } from "./chat.model.ts";
import { ChatReport } from "./chatReport.model.ts";
import { Message } from "./message.model.ts";

/**
 * Removes every direct chat a user participates in, along with all messages,
 * report entries, and storage objects tied to those chats.
 */
export const deleteChatsForUser = async (
  userId: Types.ObjectId
): Promise<void> => {
  const chats = await Chat.find({ participants: userId }).select("_id");
  const chatIds = chats.map(chat => chat._id);
  const messages =
    chatIds.length > 0
      ? await Message.find({ chat: { $in: chatIds } }).select(
          "sender attachments"
        )
      : [];

  const mediaBySender = new Map<
    string,
    { sender: Types.ObjectId; urls: string[] }
  >();

  for (const message of messages) {
    if (message.attachments.length === 0) continue;
    const key = message.sender.toString();
    const entry = mediaBySender.get(key) ?? {
      sender: message.sender,
      urls: [],
    };
    entry.urls.push(...message.attachments);
    mediaBySender.set(key, entry);
  }

  await Promise.all([
    ...[...mediaBySender.values()].map(entry =>
      deleteOwnedMediaUrls(entry.urls, entry.sender)
    ),
    chatIds.length > 0
      ? Message.deleteMany({ chat: { $in: chatIds } })
      : Promise.resolve(),
    ChatReport.deleteMany({
      $or: [
        { reporter: userId },
        ...(chatIds.length > 0 ? [{ chat: { $in: chatIds } }] : []),
      ],
    }),
    chatIds.length > 0
      ? Chat.deleteMany({ _id: { $in: chatIds } })
      : Promise.resolve(),
  ]);
};
