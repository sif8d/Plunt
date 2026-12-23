import { Types } from "mongoose";

import { AppError } from "../../errors/appError.ts";
import { emitToUser } from "../../realtime/socket.emitter.ts";
import {
  assertOwnedMediaUrls,
  deleteOwnedMediaUrls,
} from "../media/media.service.ts";
import { User } from "../user/user.model.ts";
import type { IUser } from "../user/user.types.ts";
import type { PaginationParams } from "../user/user.validation.ts";
import { Chat } from "./chat.model.ts";
import { ChatReport } from "./chatReport.model.ts";
import type { IChat, IMessage } from "./chat.type.ts";
import type {
  CreateMessageInput,
  MessagesQuery,
  ReportChatInput,
  UpdateMessageInput,
} from "./chat.validation.ts";
import { Message } from "./message.model.ts";

type UserSummary = {
  id: string;
  name: string;
  username: string;
  avatar: string;
};

type ReplyPreview = {
  id: string;
  body: string;
  senderId: string;
  hasAttachments: boolean;
};

type ReadReceiptSettings = Map<string, boolean>;

const getReadReceiptSettings = async (
  messages: IMessage[]
): Promise<ReadReceiptSettings> => {
  const userIds = [
    ...new Set(
      messages.flatMap(message =>
        message.readBy.map(receipt => receipt.user.toString())
      )
    ),
  ].map(id => new Types.ObjectId(id));

  if (userIds.length === 0) {
    return new Map();
  }

  const users = await User.find({ _id: { $in: userIds } }).select(
    "profile.settings.messages.readReceipts"
  );

  return new Map(
    users.map(user => [
      user._id.toString(),
      user.profile.settings?.messages?.readReceipts !== false,
    ])
  );
};

const UNKNOWN_USER: UserSummary = {
  id: "",
  name: "Unknown user",
  username: "",
  avatar: "",
};

const buildMeta = (page: number, limit: number, total: number) => {
  const totalPages = Math.ceil(total / limit);

  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

const toSummary = (user: {
  _id: Types.ObjectId;
  profile: {
    personaleInfo: {
      name: string;
      username: string;
      avatar?: string;
    };
  };
}): UserSummary => ({
  id: user._id.toString(),
  name: user.profile.personaleInfo.name,
  username: user.profile.personaleInfo.username,
  avatar: user.profile.personaleInfo.avatar ?? "",
});

const getUserSummaries = async (
  userIds: Types.ObjectId[]
): Promise<Map<string, UserSummary>> => {
  const uniqueIds = [...new Set(userIds.map(String))].map(
    id => new Types.ObjectId(id)
  );

  if (uniqueIds.length === 0) {
    return new Map();
  }

  const users = await User.find({ _id: { $in: uniqueIds } }).select(
    "profile.personaleInfo.name profile.personaleInfo.username profile.personaleInfo.avatar"
  );

  return new Map<string, UserSummary>(
    users.map(user => [user._id.toString(), toSummary(user)])
  );
};

const previewForMessage = (message: Pick<IMessage, "body" | "attachments">) => {
  const body = message.body.trim();

  if (body) {
    return body.length > 140 ? `${body.slice(0, 140)}…` : body;
  }

  return message.attachments.length > 0 ? "Sent an attachment" : "";
};

const serializeChat = (
  chat: IChat,
  otherUser: UserSummary,
  unreadCount: number,
  isBlocked: boolean
) => ({
  id: chat._id,
  type: chat.type,
  name: otherUser.name,
  username: otherUser.username,
  avatar: otherUser.avatar,
  participantIds: chat.participants.map(id => id.toString()),
  otherUser,
  unreadCount,
  isBlocked,
  lastMessageAt: chat.lastMessageAt,
  lastMessagePreview: chat.lastMessagePreview ?? "",
});

const serializeMessage = (
  message: IMessage,
  viewerId: Types.ObjectId,
  sender: UserSummary,
  replyTo: IMessage | null,
  readReceiptSettings?: ReadReceiptSettings
): {
  id: Types.ObjectId;
  chatId: Types.ObjectId;
  sender: UserSummary;
  body: string;
  attachments: string[];
  replyTo: ReplyPreview | null;
  isEdited: boolean;
  isMine: boolean;
  readBy: { userId: string; readAt: Date }[];
  createdAt: Date;
  updatedAt: Date;
} => ({
  id: message._id,
  chatId: message.chat,
  sender,
  body: message.body,
  attachments: message.attachments,
  replyTo: replyTo
    ? {
        id: replyTo._id.toString(),
        body: replyTo.body,
        senderId: replyTo.sender.toString(),
        hasAttachments: replyTo.attachments.length > 0,
      }
    : null,
  isEdited: message.isEdited,
  isMine: message.sender.equals(viewerId),
  readBy: message.readBy
    .filter(
      receipt =>
        readReceiptSettings?.get(receipt.user.toString()) !== false
    )
    .map(receipt => ({
      userId: receipt.user.toString(),
      readAt: receipt.readAt,
    })),
  createdAt: message.createdAt,
  updatedAt: message.updatedAt,
});

const getChatForParticipant = async (
  userId: Types.ObjectId,
  chatId: string
) => {
  if (!Types.ObjectId.isValid(chatId)) {
    throw new AppError("invalid_chat_id", "Invalid chat id.", 400);
  }

  const chat = await Chat.findOne({ _id: chatId, participants: userId });

  if (!chat) {
    throw new AppError("chat_not_found", "Chat not found.", 404);
  }

  return chat;
};

const getOtherParticipantId = (
  chat: IChat,
  userId: Types.ObjectId
): Types.ObjectId => {
  const other = chat.participants.find(id => !id.equals(userId));

  if (!other) {
    throw new AppError("chat_not_found", "Chat not found.", 404);
  }

  return other;
};

const getUnreadCount = async (
  chatId: Types.ObjectId,
  userId: Types.ObjectId
): Promise<number> => {
  return Message.countDocuments({
    chat: chatId,
    sender: { $ne: userId },
    "readBy.user": { $ne: userId },
  });
};

const getUnreadCountMap = async (
  chatIds: Types.ObjectId[],
  userId: Types.ObjectId
): Promise<Map<string, number>> => {
  if (chatIds.length === 0) {
    return new Map();
  }

  const rows = await Message.aggregate<{ _id: Types.ObjectId; count: number }>([
    {
      $match: {
        chat: { $in: chatIds },
        sender: { $ne: userId },
        "readBy.user": { $ne: userId },
      },
    },
    { $group: { _id: "$chat", count: { $sum: 1 } } },
  ]);

  return new Map(rows.map(row => [row._id.toString(), row.count]));
};

const buildChatDto = async (
  chat: IChat,
  viewerId: Types.ObjectId,
  userMap?: Map<string, UserSummary>
) => {
  const otherId = getOtherParticipantId(chat, viewerId);
  let users = userMap;

  if (!users) {
    users = await getUserSummaries([otherId]);
  }

  const otherUser = users.get(otherId.toString()) ?? UNKNOWN_USER;
  const [unreadCount, viewer] = await Promise.all([
    getUnreadCount(chat._id, viewerId),
    User.findById(viewerId).select("profile.blocked"),
  ]);
  const isBlocked =
    viewer?.profile.blocked.some(id => id.equals(otherId)) ?? false;

  return serializeChat(chat, otherUser, unreadCount, isBlocked);
};

const emitChatWithEvent = async (
  chat: IChat,
  event: "chat:new" | "chat:updated"
): Promise<void> => {
  try {
    const [userMap, participantUsers] = await Promise.all([
      getUserSummaries(chat.participants),
      User.find({ _id: { $in: chat.participants } }).select(
        "profile.blocked"
      ),
    ]);
    const blockedSets = new Map(
      participantUsers.map(user => [
        user._id.toString(),
        new Set(user.profile.blocked.map(id => id.toString())),
      ])
    );

    await Promise.all(
      chat.participants.map(async participantId => {
        const otherId = getOtherParticipantId(chat, participantId);
        const otherUser = userMap.get(otherId.toString()) ?? UNKNOWN_USER;
        const unreadCount = await getUnreadCount(chat._id, participantId);
        const isBlocked =
          blockedSets.get(participantId.toString())?.has(otherId.toString()) ??
          false;
        emitToUser(participantId, event, {
          chat: serializeChat(chat, otherUser, unreadCount, isBlocked),
        });
      })
    );
  } catch (error) {
    console.error("[chat] Failed to emit chat event:", error);
  }
};

const emitMessageEvent = async (
  chat: IChat,
  message: IMessage,
  event: "message:new" | "message:updated"
): Promise<void> => {
  try {
    const [userMap, readReceiptSettings, replyTo] = await Promise.all([
      getUserSummaries(chat.participants),
      getReadReceiptSettings([message]),
      message.replyTo
        ? Message.findById(message.replyTo).select("body sender attachments")
        : Promise.resolve(null),
    ]);
    const sender = userMap.get(message.sender.toString()) ?? UNKNOWN_USER;

    await Promise.all(
      chat.participants.map(async participantId => {
        emitToUser(participantId, event, {
          message: serializeMessage(
            message,
            participantId,
            sender,
            replyTo,
            readReceiptSettings
          ),
        });
      })
    );

    await emitChatWithEvent(chat, "chat:updated");
  } catch (error) {
    console.error("[chat] Failed to emit message event:", error);
  }
};

const assertParticipantsNotBlocked = async (
  user: IUser,
  otherId: Types.ObjectId
) => {
  const other = await User.findById(otherId).select(
    "status profile.blocked profile.personaleInfo.name profile.personaleInfo.username profile.personaleInfo.avatar"
  );

  if (!other || other.status !== "active") {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  if (user.profile.blocked.some(id => id.equals(otherId))) {
    throw new AppError(
      "user_is_blocked",
      "Unblock this user to interact with them.",
      403
    );
  }

  if (other.profile.blocked.some(id => id.equals(user._id))) {
    throw new AppError(
      "blocked_by_user",
      "You cannot interact with this user.",
      403
    );
  }

  return other;
};

export const getOrCreateDirectChat = async (
  user: IUser,
  targetId: string
) => {
  if (!Types.ObjectId.isValid(targetId)) {
    throw new AppError("invalid_user_id", "Invalid user id.", 400);
  }

  const otherId = new Types.ObjectId(targetId);

  if (user._id.equals(otherId)) {
    throw new AppError(
      "invalid_action",
      "You cannot start a chat with yourself.",
      400
    );
  }

  const other = await assertParticipantsNotBlocked(user, otherId);
  const sortedIds = [user._id, otherId].sort((a, b) =>
    a.toString().localeCompare(b.toString())
  );
  const pairKey = sortedIds.map(id => id.toString()).join(":");
  const existing = await Chat.findOne({ pairKey });

  const chat = await Chat.findOneAndUpdate(
    { pairKey },
    {
      $setOnInsert: {
        type: "direct",
        participants: sortedIds,
        pairKey,
        lastMessage: null,
        lastMessageAt: null,
        lastMessagePreview: "",
      },
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );

  if (!chat) {
    throw new AppError("chat_not_found", "Chat not found.", 404);
  }

  const otherSummary = toSummary(other);

  if (!existing) {
    await emitChatWithEvent(chat, "chat:new");
  }

  const isBlocked = user.profile.blocked.some(id => id.equals(otherId));

  return serializeChat(
    chat,
    otherSummary,
    await getUnreadCount(chat._id, user._id),
    isBlocked
  );
};

export const listChats = async (
  userId: Types.ObjectId,
  pagination: PaginationParams
) => {
  const { page, limit } = pagination;
  const filter = { participants: userId };
  const total = await Chat.countDocuments(filter);

  const chats = await Chat.find(filter)
    .sort({ lastMessageAt: -1, updatedAt: -1, _id: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const otherIds = chats.map(chat => getOtherParticipantId(chat, userId));
  const [viewer, userMap, unreadMap] = await Promise.all([
    User.findById(userId).select("profile.blocked"),
    getUserSummaries(otherIds),
    getUnreadCountMap(
      chats.map(chat => chat._id),
      userId
    ),
  ]);
  const blockedSet = new Set(
    viewer?.profile.blocked.map(id => id.toString()) ?? []
  );

  const items = chats.map(chat => {
    const otherId = getOtherParticipantId(chat, userId);
    return serializeChat(
      chat,
      userMap.get(otherId.toString()) ?? UNKNOWN_USER,
      unreadMap.get(chat._id.toString()) ?? 0,
      blockedSet.has(otherId.toString())
    );
  });

  return { items, meta: buildMeta(page, limit, total) };
};

export const getChatUnreadTotal = async (userId: Types.ObjectId) => {
  const chatIds = await Chat.find({ participants: userId }).distinct("_id");

  if (chatIds.length === 0) {
    return { unreadCount: 0 };
  }

  const unreadCount = await Message.countDocuments({
    chat: { $in: chatIds },
    sender: { $ne: userId },
    "readBy.user": { $ne: userId },
  });

  return { unreadCount };
};

export const getChat = async (userId: Types.ObjectId, chatId: string) => {
  const chat = await getChatForParticipant(userId, chatId);
  return buildChatDto(chat, userId);
};

export const listMessages = async (
  userId: Types.ObjectId,
  chatId: string,
  query: MessagesQuery
) => {
  const chat = await getChatForParticipant(userId, chatId);
  const { page, limit, order } = query;
  const filter = { chat: chat._id };
  const total = await Message.countDocuments(filter);

  const messages = await Message.find(filter)
    .sort(
      order === "newest"
        ? { createdAt: -1, _id: -1 }
        : { createdAt: 1, _id: 1 }
    )
    .skip((page - 1) * limit)
    .limit(limit);

  const replyIds = [
    ...new Set(
      messages
        .map(message => message.replyTo?.toString())
        .filter((id): id is string => Boolean(id))
    ),
  ].map(id => new Types.ObjectId(id));

  const [userMap, replies, readReceiptSettings] = await Promise.all([
    getUserSummaries(messages.map(message => message.sender)),
    replyIds.length > 0
      ? Message.find({ _id: { $in: replyIds } }).select(
          "body sender attachments"
        )
      : Promise.resolve([]),
    getReadReceiptSettings(messages),
  ]);

  const replyMap = new Map(replies.map(reply => [reply._id.toString(), reply]));

  const items = messages.map(message =>
    serializeMessage(
      message,
      userId,
      userMap.get(message.sender.toString()) ?? UNKNOWN_USER,
      message.replyTo
        ? replyMap.get(message.replyTo.toString()) ?? null
        : null,
      readReceiptSettings
    )
  );

  return { items, meta: buildMeta(page, limit, total) };
};

export const sendMessage = async (
  user: IUser,
  chatId: string,
  data: CreateMessageInput
) => {
  const chat = await getChatForParticipant(user._id, chatId);
  const otherId = getOtherParticipantId(chat, user._id);
  await assertParticipantsNotBlocked(user, otherId);

  if (data.attachments.length > 0) {
    await assertOwnedMediaUrls(user._id, "chat", data.attachments);
  }

  let replyTo: IMessage | null = null;

  if (data.replyTo) {
    const replyId = new Types.ObjectId(data.replyTo);
    replyTo = await Message.findOne({ _id: replyId, chat: chat._id });

    if (!replyTo) {
      throw new AppError("reply_not_found", "Reply message not found.", 404);
    }
  }

  const message = await Message.create({
    chat: chat._id,
    sender: user._id,
    body: data.body,
    attachments: data.attachments ?? [],
    replyTo: replyTo?._id ?? null,
    isEdited: false,
    readBy: [{ user: user._id, readAt: new Date() }],
  });

  chat.lastMessage = message._id;
  chat.lastMessageAt = message.createdAt;
  chat.lastMessagePreview = previewForMessage(message);
  await chat.save();

  await emitMessageEvent(chat, message, "message:new");

  const readReceiptSettings = await getReadReceiptSettings([message]);
  return serializeMessage(
    message,
    user._id,
    toSummary(user),
    replyTo,
    readReceiptSettings
  );
};

export const updateMessage = async (
  userId: Types.ObjectId,
  messageId: string,
  data: UpdateMessageInput
) => {
  if (!Types.ObjectId.isValid(messageId)) {
    throw new AppError("invalid_message_id", "Invalid message id.", 400);
  }

  const message = await Message.findById(messageId);

  if (!message || !message.sender.equals(userId)) {
    throw new AppError("message_not_found", "Message not found.", 404);
  }

  const chat = await Chat.findById(message.chat);

  if (!chat) {
    throw new AppError("chat_not_found", "Chat not found.", 404);
  }

  message.body = data.body;
  message.isEdited = true;
  await message.save();

  if (chat.lastMessage && chat.lastMessage.equals(message._id)) {
    chat.lastMessagePreview = previewForMessage(message);
    await chat.save();
  }

  await emitMessageEvent(chat, message, "message:updated");

  const [senderMap, replyTo, readReceiptSettings] = await Promise.all([
    getUserSummaries([message.sender]),
    message.replyTo ? Message.findById(message.replyTo) : Promise.resolve(null),
    getReadReceiptSettings([message]),
  ]);

  return serializeMessage(
    message,
    userId,
    senderMap.get(message.sender.toString()) ?? UNKNOWN_USER,
    replyTo,
    readReceiptSettings
  );
};

export const deleteMessage = async (
  userId: Types.ObjectId,
  messageId: string
) => {
  if (!Types.ObjectId.isValid(messageId)) {
    throw new AppError("invalid_message_id", "Invalid message id.", 400);
  }

  const message = await Message.findById(messageId);

  if (!message || !message.sender.equals(userId)) {
    throw new AppError("message_not_found", "Message not found.", 404);
  }

  const chat = await Chat.findById(message.chat);

  if (!chat) {
    throw new AppError("chat_not_found", "Chat not found.", 404);
  }

  await Promise.all([
    Message.deleteOne({ _id: message._id }),
    Message.updateMany(
      { chat: chat._id, replyTo: message._id },
      { $set: { replyTo: null } }
    ),
    deleteOwnedMediaUrls(message.attachments, message.sender),
  ]);

  if (chat.lastMessage && chat.lastMessage.equals(message._id)) {
    const latest = await Message.findOne({ chat: chat._id }).sort({
      createdAt: -1,
      _id: -1,
    });
    chat.lastMessage = latest?._id ?? null;
    chat.lastMessageAt = latest?.createdAt ?? null;
    chat.lastMessagePreview = latest ? previewForMessage(latest) : "";
    await chat.save();
  }

  await Promise.all(
    chat.participants.map(participantId => {
      emitToUser(participantId, "message:deleted", {
        messageId: message._id.toString(),
        chatId: chat._id.toString(),
      });
      return Promise.resolve();
    })
  );
  await emitChatWithEvent(chat, "chat:updated");

  return {
    deleted: true as const,
    id: message._id,
    chatId: chat._id,
  };
};

export const markChatRead = async (
  userId: Types.ObjectId,
  chatId: string,
  messageIds?: string[]
) => {
  const chat = await getChatForParticipant(userId, chatId);
  const readAt = new Date();
  const filter: Record<string, unknown> = {
    chat: chat._id,
    sender: { $ne: userId },
    "readBy.user": { $ne: userId },
  };

  if (messageIds && messageIds.length > 0) {
    filter._id = {
      $in: messageIds.map(id => new Types.ObjectId(id)),
    };
  }

  await Message.updateMany(filter, {
    $push: {
      readBy: { user: userId, readAt },
    },
  });

  const reader = await User.findById(userId).select(
    "profile.settings.messages.readReceipts"
  );
  const readReceiptsEnabled =
    reader?.profile.settings?.messages?.readReceipts !== false;

  if (readReceiptsEnabled) {
    await Promise.all(
      chat.participants.map(async participantId => {
        emitToUser(participantId, "chat:read", {
          chatId: chat._id.toString(),
          userId: userId.toString(),
        });
      })
    );
  }
  await emitChatWithEvent(chat, "chat:updated");

  return { chatId: chat._id, readAt };
};

export const notifyChatReadReceiptsChanged = async (
  userId: Types.ObjectId
): Promise<void> => {
  const chats = await Chat.find({ participants: userId }).select("participants");

  for (const chat of chats) {
    for (const participantId of chat.participants) {
      emitToUser(participantId, "chat:read", {
        chatId: chat._id.toString(),
        userId: userId.toString(),
      });
    }
  }
};

export const notifyChatTypingStopped = async (
  userId: Types.ObjectId
): Promise<void> => {
  const chats = await Chat.find({ participants: userId }).select("participants");

  for (const chat of chats) {
    for (const participantId of chat.participants) {
      if (participantId.equals(userId)) {
        continue;
      }

      emitToUser(participantId, "chat:typing", {
        chatId: chat._id.toString(),
        userId: userId.toString(),
        isTyping: false,
      });
    }
  }
};

export const deleteChat = async (
  userId: Types.ObjectId,
  chatId: string
) => {
  const chat = await getChatForParticipant(userId, chatId);
  const participantIds = chat.participants.map(id => id.toString());
  const messages = await Message.find({ chat: chat._id }).select(
    "sender attachments"
  );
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
    Message.deleteMany({ chat: chat._id }),
    ChatReport.deleteMany({ chat: chat._id }),
    Chat.deleteOne({ _id: chat._id }),
  ]);

  for (const participantId of participantIds) {
    emitToUser(participantId, "chat:deleted", {
      chatId: chat._id.toString(),
    });
  }

  return { deleted: true as const, id: chat._id };
};

export const reportChat = async (
  user: IUser,
  chatId: string,
  data: ReportChatInput
) => {
  const chat = await getChatForParticipant(user._id, chatId);

  const existing = await ChatReport.findOne({
    chat: chat._id,
    reporter: user._id,
  }).select("_id");

  if (existing) {
    throw new AppError(
      "chat_already_reported",
      "You already reported this chat.",
      409
    );
  }

  let report;

  try {
    report = await ChatReport.create({
      chat: chat._id,
      reporter: user._id,
      reason: data.reason,
      description: data.description,
    });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      throw new AppError(
        "chat_already_reported",
        "You already reported this chat.",
        409
      );
    }

    throw error;
  }

  return {
    id: report._id,
    chat: report.chat,
    reason: report.reason,
    description: report.description,
    status: report.status,
    createdAt: report.createdAt,
  };
};
