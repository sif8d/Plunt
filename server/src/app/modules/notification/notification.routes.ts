import { Router } from "express";

import { auth } from "../../middlewares/auth.ts";
import * as notificationController from "./notification.controller.ts";

const notificationRouter = Router();

notificationRouter.get(
  "/me/notifications",
  auth,
  notificationController.getNotifications
);
notificationRouter.get(
  "/me/notifications/unread-count",
  auth,
  notificationController.getUnreadNotificationCount
);
notificationRouter.post(
  "/me/notifications/read-all",
  auth,
  notificationController.markAllNotificationsRead
);
notificationRouter.patch(
  "/me/notifications/:notificationId/read",
  auth,
  notificationController.markNotificationRead
);
notificationRouter.delete(
  "/me/notifications/:notificationId",
  auth,
  notificationController.deleteNotification
);

export { notificationRouter };
