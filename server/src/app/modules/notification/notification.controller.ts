import type { NextFunction, Request, Response } from "express";

import { AppError } from "../../errors/appError.ts";
import * as notificationService from "./notification.service.ts";
import {
  notificationIdParamsSchema,
  notificationsQuerySchema,
  readAllNotificationsQuerySchema,
} from "./notification.validation.ts";

const requireUser = (req: Request) => {
  if (!req.user) {
    throw new AppError("unauthorized", "Authentication required.", 401);
  }

  return req.user;
};

const parseNotificationId = (req: Request) => {
  const params = notificationIdParamsSchema.safeParse(req.params);

  if (!params.success) {
    throw new AppError(
      "invalid_notification_id",
      "Invalid notification id.",
      400
    );
  }

  return params.data.notificationId;
};

export const getNotifications = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const query = notificationsQuerySchema.safeParse(req.query);

    if (!query.success) {
      next(query.error);
      return;
    }

    const result = await notificationService.listNotifications(
      user._id,
      query.data
    );

    res.status(200).json({
      message: "success",
      data: result.items,
      meta: result.meta,
    });
  } catch (err) {
    next(err);
  }
};

export const getUnreadNotificationCount = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const result =
      await notificationService.getUnreadNotificationCount(user._id);

    res.status(200).json({ message: "success", data: result });
  } catch (err) {
    next(err);
  }
};

export const markNotificationRead = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const notificationId = parseNotificationId(req);
    const data = await notificationService.markNotificationRead(
      user._id,
      notificationId
    );

    res.status(200).json({ message: "success", data });
  } catch (err) {
    next(err);
  }
};

export const markAllNotificationsRead = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const query = readAllNotificationsQuerySchema.safeParse(req.query);

    if (!query.success) {
      next(query.error);
      return;
    }

    const data = await notificationService.markAllNotificationsRead(
      user._id,
      query.data
    );

    res.status(200).json({ message: "success", data });
  } catch (err) {
    next(err);
  }
};

export const deleteNotification = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const notificationId = parseNotificationId(req);
    const data = await notificationService.deleteNotification(
      user._id,
      notificationId
    );

    res.status(200).json({ message: "success", data });
  } catch (err) {
    next(err);
  }
};
