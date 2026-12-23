import { Types } from "mongoose";

import { emitToUser, getSocketServer } from "../../realtime/socket.emitter.ts";
import { Notification } from "./notification.model.ts";
import { serializeNotification } from "./notification.serializer.ts";
import type { INotification, NotificationTab } from "./notification.type.ts";

const logEmitError = (error: unknown): void => {
  console.error("[notification] Failed to emit realtime event:", error);
};

export const emitUnreadCount = async (
  userId: Types.ObjectId | string
): Promise<void> => {
  if (!getSocketServer()) {
    return;
  }

  try {
    const unreadCount = await Notification.countDocuments({
      recipient: userId,
      readAt: null,
    });
    emitToUser(userId, "notification:unread-count", { unreadCount });
  } catch (error) {
    logEmitError(error);
  }
};

export const emitNotificationCreated = async (
  notification: INotification
): Promise<void> => {
  if (!getSocketServer()) {
    return;
  }

  try {
    emitToUser(notification.recipient, "notification:new", {
      notification: serializeNotification(notification),
    });
    await emitUnreadCount(notification.recipient);
  } catch (error) {
    logEmitError(error);
  }
};

export const emitNotificationRead = async (
  notification: INotification
): Promise<void> => {
  if (!getSocketServer()) {
    return;
  }

  try {
    emitToUser(notification.recipient, "notification:read", {
      notification: serializeNotification(notification),
    });
    await emitUnreadCount(notification.recipient);
  } catch (error) {
    logEmitError(error);
  }
};

export const emitNotificationsReadAll = async (
  userId: Types.ObjectId | string,
  tab: NotificationTab,
  updated: number
): Promise<void> => {
  if (!getSocketServer()) {
    return;
  }

  try {
    emitToUser(userId, "notification:read-all", { tab, updated });
    await emitUnreadCount(userId);
  } catch (error) {
    logEmitError(error);
  }
};

export const emitNotificationDeleted = async (
  userId: Types.ObjectId | string,
  notificationId: Types.ObjectId | string
): Promise<void> => {
  if (!getSocketServer()) {
    return;
  }

  try {
    emitToUser(userId, "notification:deleted", {
      id: notificationId.toString(),
    });
    await emitUnreadCount(userId);
  } catch (error) {
    logEmitError(error);
  }
};

export const emitNotificationsChanged = async (
  userIds: Array<Types.ObjectId | string>,
  reason: string
): Promise<void> => {
  if (!getSocketServer()) {
    return;
  }

  const uniqueIds = [...new Set(userIds.map(id => id.toString()))];

  await Promise.all(
    uniqueIds.map(async id => {
      try {
        const recipient = new Types.ObjectId(id);
        emitToUser(recipient, "notifications:changed", { reason });
        await emitUnreadCount(recipient);
      } catch (error) {
        logEmitError(error);
      }
    })
  );
};
