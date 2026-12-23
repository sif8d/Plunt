import type { NextFunction, Request, Response } from "express";

import { AppError } from "../../errors/appError.ts";
import { paginationParamsSchema } from "../user/user.validation.ts";
import * as chatService from "./chat.service.ts";
import {
  chatIdParamsSchema,
  createDirectChatSchema,
  createMessageSchema,
  messageIdParamsSchema,
  messagesQuerySchema,
  markChatReadSchema,
  reportChatSchema,
  updateMessageSchema,
} from "./chat.validation.ts";

const requireUser = (req: Request) => {
  if (!req.user) {
    throw new AppError("unauthorized", "Authentication required.", 401);
  }

  return req.user;
};

const parseChatId = (req: Request) => {
  const params = chatIdParamsSchema.safeParse(req.params);

  if (!params.success) {
    throw new AppError("invalid_chat_id", "Invalid chat id.", 400);
  }

  return params.data.chatId;
};

const parseMessageId = (req: Request) => {
  const params = messageIdParamsSchema.safeParse(req.params);

  if (!params.success) {
    throw new AppError("invalid_message_id", "Invalid message id.", 400);
  }

  return params.data.messageId;
};

export const getChats = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const pagination = paginationParamsSchema.safeParse(req.query);

    if (!pagination.success) {
      next(pagination.error);
      return;
    }

    const result = await chatService.listChats(user._id, pagination.data);

    res.status(200).json({
      message: "success",
      data: result.items,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getChatsUnreadCount = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const result = await chatService.getChatUnreadTotal(user._id);

    res.status(200).json({ message: "success", data: result });
  } catch (error) {
    next(error);
  }
};

export const getChat = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const chatId = parseChatId(req);
    const data = await chatService.getChat(user._id, chatId);

    res.status(200).json({ message: "success", data });
  } catch (error) {
    next(error);
  }
};

export const createDirectChat = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const body = createDirectChatSchema.safeParse(req.body);

    if (!body.success) {
      next(body.error);
      return;
    }

    const data = await chatService.getOrCreateDirectChat(
      user,
      body.data.userId
    );

    res.status(200).json({ message: "success", data });
  } catch (error) {
    next(error);
  }
};

export const deleteChat = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const chatId = parseChatId(req);
    const data = await chatService.deleteChat(user._id, chatId);

    res.status(200).json({ message: "success", data });
  } catch (error) {
    next(error);
  }
};

export const getChatMessages = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const chatId = parseChatId(req);
    const query = messagesQuerySchema.safeParse(req.query);

    if (!query.success) {
      next(query.error);
      return;
    }

    const result = await chatService.listMessages(user._id, chatId, query.data);

    res.status(200).json({
      message: "success",
      data: result.items,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const sendMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const chatId = parseChatId(req);
    const body = createMessageSchema.safeParse(req.body);

    if (!body.success) {
      next(body.error);
      return;
    }

    const data = await chatService.sendMessage(user, chatId, body.data);

    res.status(201).json({ message: "success", data });
  } catch (error) {
    next(error);
  }
};

export const updateMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const messageId = parseMessageId(req);
    const body = updateMessageSchema.safeParse(req.body);

    if (!body.success) {
      next(body.error);
      return;
    }

    const data = await chatService.updateMessage(user._id, messageId, body.data);

    res.status(200).json({ message: "success", data });
  } catch (error) {
    next(error);
  }
};

export const deleteMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const messageId = parseMessageId(req);
    const data = await chatService.deleteMessage(user._id, messageId);

    res.status(200).json({ message: "success", data });
  } catch (error) {
    next(error);
  }
};

export const markChatRead = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const chatId = parseChatId(req);
    const body = markChatReadSchema.safeParse(req.body);

    if (!body.success) {
      next(body.error);
      return;
    }

    const data = await chatService.markChatRead(
      user._id,
      chatId,
      body.data.messageIds
    );

    res.status(200).json({ message: "success", data });
  } catch (error) {
    next(error);
  }
};

export const reportChat = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const chatId = parseChatId(req);
    const body = reportChatSchema.safeParse(req.body);

    if (!body.success) {
      next(body.error);
      return;
    }

    const data = await chatService.reportChat(user, chatId, body.data);

    res.status(201).json({ message: "success", data });
  } catch (error) {
    next(error);
  }
};
