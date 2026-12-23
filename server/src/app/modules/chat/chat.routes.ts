import { Router } from "express";

import { auth } from "../../middlewares/auth.ts";
import { validate } from "../../middlewares/validate.ts";
import * as chatController from "./chat.controller.ts";
import {
  createDirectChatSchema,
  createMessageSchema,
  reportChatSchema,
  updateMessageSchema,
} from "./chat.validation.ts";

const chatRouter = Router();

chatRouter.get("/me/chats", auth, chatController.getChats);
chatRouter.get(
  "/me/chats/unread-count",
  auth,
  chatController.getChatsUnreadCount
);
chatRouter.post(
  "/chats/direct",
  auth,
  validate(createDirectChatSchema),
  chatController.createDirectChat
);
chatRouter.get("/chats/:chatId", auth, chatController.getChat);
chatRouter.delete("/chats/:chatId", auth, chatController.deleteChat);
chatRouter.get(
  "/chats/:chatId/messages",
  auth,
  chatController.getChatMessages
);
chatRouter.post(
  "/chats/:chatId/messages",
  auth,
  validate(createMessageSchema),
  chatController.sendMessage
);
chatRouter.post("/chats/:chatId/read", auth, chatController.markChatRead);
chatRouter.post(
  "/chats/:chatId/report",
  auth,
  validate(reportChatSchema),
  chatController.reportChat
);
chatRouter.patch(
  "/messages/:messageId",
  auth,
  validate(updateMessageSchema),
  chatController.updateMessage
);
chatRouter.delete("/messages/:messageId", auth, chatController.deleteMessage);

export { chatRouter };
