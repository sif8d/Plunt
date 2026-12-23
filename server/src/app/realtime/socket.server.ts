import type { Server as HttpServer } from "node:http";
import { Types } from "mongoose";
import { Server, type Socket } from "socket.io";

import { resolveCorsOrigin } from "../utils/cors.ts";
import { Chat } from "../modules/chat/chat.model.ts";
import { User } from "../modules/user/user.model.ts";
import {
  authenticateSocketToken,
  extractSocketToken,
} from "./socket.auth.ts";
import {
  emitToUser,
  setActiveStatusSyncHandler,
  setSocketServer,
  userRoom,
} from "./socket.emitter.ts";

type SocketData = {
  userId: string;
  expiresAt: Date | null;
  activeStatus: boolean;
};

export const initSocket = (httpServer: HttpServer): Server => {
  const io = new Server(httpServer, {
    cors: {
      origin: resolveCorsOrigin(),
      credentials: true,
    },
  });

  const onlineCounts = new Map<string, number>();

  io.use(async (socket, next) => {
    try {
      const token = extractSocketToken(socket);

      if (!token) {
        next(new Error("unauthorized"));
        return;
      }

      const { user, expiresAt } = await authenticateSocketToken(token);
      const data = socket.data as SocketData;
      data.userId = user._id.toString();
      data.expiresAt = expiresAt;
      data.activeStatus =
        user.profile.settings?.messages?.activeStatus !== false;
      next();
    } catch {
      next(new Error("unauthorized"));
    }
  });

  io.on("connection", socket => {
    const data = socket.data as SocketData;
    socket.join(userRoom(data.userId));

    if (data.activeStatus) {
      const previousCount = onlineCounts.get(data.userId) ?? 0;
      onlineCounts.set(data.userId, previousCount + 1);

      if (previousCount === 0) {
        io.emit("presence:update", { userId: data.userId, online: true });
      }
    }

    socket.on("presence:request", () => {
      socket.emit("presence:snapshot", {
        userIds: [...onlineCounts.keys()],
      });
    });

    socket.on("chat:typing", async (payload: unknown) => {
      try {
        if (!payload || typeof payload !== "object") {
          return;
        }

        const { chatId, isTyping } = payload as {
          chatId?: unknown;
          isTyping?: unknown;
        };

        if (typeof chatId !== "string" || !Types.ObjectId.isValid(chatId)) {
          return;
        }

        const sender = await User.findById(data.userId).select(
          "profile.settings.messages.typingIndicator"
        );

        if (sender?.profile.settings?.messages?.typingIndicator === false) {
          return;
        }

        const chat = await Chat.findOne({
          _id: chatId,
          participants: data.userId,
        }).select("participants");

        if (!chat) {
          return;
        }

        const otherId = chat.participants.find(
          participant => participant.toString() !== data.userId
        );

        if (!otherId) {
          return;
        }

        emitToUser(otherId, "chat:typing", {
          chatId,
          userId: data.userId,
          isTyping: Boolean(isTyping),
        });
      } catch (error) {
        console.error("[chat] Failed to handle typing event:", error);
      }
    });

    socket.on("disconnect", () => {
      if (!data.activeStatus) {
        return;
      }

      const count = onlineCounts.get(data.userId) ?? 0;

      if (count <= 1) {
        onlineCounts.delete(data.userId);
        io.emit("presence:update", { userId: data.userId, online: false });
      } else {
        onlineCounts.set(data.userId, count - 1);
      }
    });

    if (data.expiresAt) {
      const remaining = data.expiresAt.getTime() - Date.now();

      if (remaining <= 0) {
        socket.disconnect(true);
        return;
      }

      const expiryTimer = setTimeout(() => {
        socket.disconnect(true);
      }, remaining);
      expiryTimer.unref?.();
      socket.once("disconnect", () => clearTimeout(expiryTimer));
    }
  });

  setActiveStatusSyncHandler(async (userId, activeStatus) => {
    const sockets = await io.in(userRoom(userId)).fetchSockets();
    const previousCount = onlineCounts.get(userId) ?? 0;

    for (const socket of sockets) {
      (socket.data as SocketData).activeStatus = activeStatus;
    }

    if (!activeStatus) {
      onlineCounts.delete(userId);

      if (previousCount > 0) {
        io.emit("presence:update", { userId, online: false });
      }
      return;
    }

    if (sockets.length === 0) {
      return;
    }

    onlineCounts.set(userId, sockets.length);

    if (previousCount === 0) {
      io.emit("presence:update", { userId, online: true });
    }
  });

  setSocketServer(io);
  return io;
};
