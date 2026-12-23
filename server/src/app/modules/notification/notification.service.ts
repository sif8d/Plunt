import { Types, type HydratedDocument } from "mongoose";

import { AppError } from "../../errors/appError.ts";
import { Comment } from "../comment/comment.model.ts";
import { Post } from "../post/post.model.ts";
import { User } from "../user/user.model.ts";
import type { IUser } from "../user/user.types.ts";
import { Notification } from "./notification.model.ts";
import {
  emitNotificationCreated,
  emitNotificationDeleted,
  emitNotificationRead,
  emitNotificationsReadAll,
} from "./notification.realtime.ts";
import { serializeNotification } from "./notification.serializer.ts";
import type {
  INotification,
  NotificationKind,
  NotificationTab,
} from "./notification.type.ts";
import type {
  NotificationsQuery,
  ReadAllNotificationsQuery,
} from "./notification.validation.ts";

type NotificationSettings = IUser["profile"]["settings"]["notifications"];

export type NotificationSession = {
  device?: string;
  browser?: string | null;
  location?: string | null;
};

export type CreateNotificationInput = {
  recipientId: Types.ObjectId;
  actorId?: Types.ObjectId | null | undefined;
  type: NotificationKind;
  postId?: Types.ObjectId | null | undefined;
  commentId?: Types.ObjectId | null | undefined;
  session?: NotificationSession | undefined;
};

const TAB_TYPES: Record<
  Exclude<NotificationTab, "all">,
  NotificationKind[]
> = {
  follows: [
    "follow",
    "unfollow",
    "follow_request",
    "follow_request_confirmation",
  ],
  mentions: ["mention"],
  your_content: ["like", "dislike", "comment", "save"],
  logs: ["login"],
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

const isNotificationEnabled = (
  type: NotificationKind,
  settings: NotificationSettings
): boolean => {
  if (settings.enable === false) {
    return false;
  }

  switch (type) {
    case "like":
      return settings.yourContent.postLikes !== false;
    case "dislike":
      return settings.yourContent.postDislikes !== false;
    case "comment":
      return settings.yourContent.postComments !== false;
    case "save":
      return settings.yourContent.postSaves !== false;
    case "follow":
    case "follow_request":
      return settings.followerActivity.newFollowers !== false;
    case "unfollow":
      return settings.followerActivity.unfollows !== false;
    case "follow_request_confirmation":
      return settings.followerActivity.followRequestConfirmation !== false;
    case "mention":
      return true;
    case "login":
      return settings.logs.logins !== false;
  }
};

const buildNotificationContent = ({
  type,
  actorName,
  actorUsername,
  post,
  comment,
  session,
}: {
  type: NotificationKind;
  actorName: string;
  actorUsername: string;
  post: { _id: Types.ObjectId; title: string; body: string } | null;
  comment: { _id: Types.ObjectId; body: string } | null;
  session?: NotificationSession | undefined;
}): { title: string; excerpt: string; targetUrl: string } => {
  const actorLabel = actorName.trim() || actorUsername;
  const actorProfileUrl = actorUsername
    ? `/profile?username=${encodeURIComponent(actorUsername)}`
    : "";
  const postId = post?._id.toString() ?? "";
  const postUrl = postId ? `/p?postId=${postId}` : "";
  const commentUrl =
    postId && comment
      ? `/p?postId=${postId}&commentId=${comment._id.toString()}`
      : postUrl;
  const postLabel = post
    ? post.title.trim() || post.body.trim()
    : "";
  const actorHandle = actorUsername ? `@${actorUsername}` : "";

  switch (type) {
    case "like":
      return {
        title: `${actorLabel} liked your post`,
        excerpt: postLabel,
        targetUrl: postUrl,
      };
    case "dislike":
      return {
        title: `${actorLabel} disliked your post`,
        excerpt: postLabel,
        targetUrl: postUrl,
      };
    case "save":
      return {
        title: `${actorLabel} saved your post`,
        excerpt: postLabel,
        targetUrl: postUrl,
      };
    case "comment":
      return {
        title: `${actorLabel} commented on your post`,
        excerpt: comment?.body ?? "",
        targetUrl: commentUrl,
      };
    case "mention":
      return {
        title: `${actorLabel} mentioned you in a comment`,
        excerpt: comment?.body ?? "",
        targetUrl: commentUrl,
      };
    case "follow":
      return {
        title: `${actorLabel} started following you`,
        excerpt: actorHandle,
        targetUrl: actorProfileUrl,
      };
    case "unfollow":
      return {
        title: `${actorLabel} unfollowed you`,
        excerpt: actorHandle,
        targetUrl: actorProfileUrl,
      };
    case "follow_request":
      return {
        title: `${actorLabel} requested to follow you`,
        excerpt: actorHandle,
        targetUrl: actorProfileUrl,
      };
    case "follow_request_confirmation":
      return {
        title: `${actorLabel} accepted your follow request`,
        excerpt: actorHandle,
        targetUrl: actorProfileUrl,
      };
    case "login": {
      const browser = session?.browser?.trim();
      const device = session?.device?.trim();
      const location = session?.location?.trim() ?? "";
      let title = "New sign-in to your account";

      if (browser && device) {
        title = `New sign-in from ${browser} on ${device}`;
      } else if (browser) {
        title = `New sign-in from ${browser}`;
      } else if (device) {
        title = `New sign-in on ${device}`;
      }

      return {
        title,
        excerpt: location,
        targetUrl: "",
      };
    }
  }
};

/**
 * Internal notification emitter. All callers use this instead of writing
 * Notification documents directly so settings, blocks and dedupe stay
 * consistent. Failures are logged and never fail the triggering action.
 */
export const createNotification = async (
  input: CreateNotificationInput
): Promise<HydratedDocument<INotification> | null> => {
  try {
    const recipient = await User.findById(input.recipientId).select(
      "status profile.blocked profile.settings.notifications"
    );

    if (!recipient || recipient.status !== "active") {
      return null;
    }

    if (
      !isNotificationEnabled(
        input.type,
        recipient.profile.settings.notifications
      )
    ) {
      return null;
    }

    let actor = null;

    if (input.actorId) {
      if (input.actorId.equals(input.recipientId)) {
        return null;
      }

      actor = await User.findById(input.actorId).select(
        "profile.personaleInfo.name profile.personaleInfo.username profile.blocked"
      );

      if (!actor) {
        return null;
      }

      const recipientBlockedActor = recipient.profile.blocked.some(id =>
        id.equals(input.actorId!)
      );
      const actorBlockedRecipient = actor.profile.blocked.some(id =>
        id.equals(input.recipientId)
      );

      if (recipientBlockedActor || actorBlockedRecipient) {
        return null;
      }
    } else if (input.type !== "login") {
      return null;
    }

    const needsPost = [
      "like",
      "dislike",
      "save",
      "comment",
      "mention",
    ].includes(input.type);
    const needsComment = input.type === "comment" || input.type === "mention";

    const post = input.postId
      ? await Post.findById(input.postId).select("title body")
      : null;
    const comment = input.commentId
      ? await Comment.findById(input.commentId).select("body")
      : null;

    if (needsPost && !post) {
      return null;
    }

    if (needsComment && !comment) {
      return null;
    }

    if (input.type !== "login") {
      const existing = await Notification.findOne({
        recipient: input.recipientId,
        actor: input.actorId ?? null,
        type: input.type,
        post: post?._id ?? null,
        comment: comment?._id ?? null,
        readAt: null,
      }).select("_id");

      if (existing) {
        return null;
      }
    }

    const actorName = actor?.profile.personaleInfo.name ?? "";
    const actorUsername = actor?.profile.personaleInfo.username ?? "";
    const content = buildNotificationContent({
      type: input.type,
      actorName,
      actorUsername,
      post,
      comment,
      session: input.session,
    });

    const notification = await Notification.create({
      recipient: input.recipientId,
      actor: input.actorId ?? null,
      type: input.type,
      title: content.title,
      excerpt: content.excerpt,
      targetUrl: content.targetUrl,
      post: post?._id ?? null,
      comment: comment?._id ?? null,
    });

    await emitNotificationCreated(notification);

    return notification;
  } catch (error) {
    console.error("[notification] Failed to create notification:", error);
    return null;
  }
};

const buildTypeFilter = (tab: NotificationTab): Record<string, unknown> => {
  if (tab === "all") {
    return {};
  }

  return { type: { $in: TAB_TYPES[tab] } };
};

export const listNotifications = async (
  userId: Types.ObjectId,
  query: NotificationsQuery
) => {
  const { page, limit, tab } = query;
  const filter = {
    recipient: userId,
    ...buildTypeFilter(tab),
  };

  const [total, notifications] = await Promise.all([
    Notification.countDocuments(filter),
    Notification.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
  ]);

  return {
    items: notifications.map(serializeNotification),
    meta: buildMeta(page, limit, total),
  };
};

export const getUnreadNotificationCount = async (
  userId: Types.ObjectId
) => {
  const unreadCount = await Notification.countDocuments({
    recipient: userId,
    readAt: null,
  });

  return { unreadCount };
};

export const markNotificationRead = async (
  userId: Types.ObjectId,
  notificationId: string
) => {
  if (!Types.ObjectId.isValid(notificationId)) {
    throw new AppError(
      "invalid_notification_id",
      "Invalid notification id.",
      400
    );
  }

  const notification = await Notification.findOne({
    _id: notificationId,
    recipient: userId,
  });

  if (!notification) {
    throw new AppError(
      "notification_not_found",
      "Notification not found.",
      404
    );
  }

  let changed = false;

  if (!notification.readAt) {
    notification.readAt = new Date();
    await notification.save();
    changed = true;
  }

  if (changed) {
    await emitNotificationRead(notification);
  }

  return serializeNotification(notification);
};

export const markAllNotificationsRead = async (
  userId: Types.ObjectId,
  query: ReadAllNotificationsQuery
) => {
  const filter = {
    recipient: userId,
    readAt: null,
    ...buildTypeFilter(query.tab),
  };

  const result = await Notification.updateMany(filter, {
    $set: { readAt: new Date() },
  });

  if (result.modifiedCount > 0) {
    await emitNotificationsReadAll(userId, query.tab, result.modifiedCount);
  }

  return { updated: result.modifiedCount };
};

export const deleteNotification = async (
  userId: Types.ObjectId,
  notificationId: string
) => {
  if (!Types.ObjectId.isValid(notificationId)) {
    throw new AppError(
      "invalid_notification_id",
      "Invalid notification id.",
      400
    );
  }

  const notification = await Notification.findOneAndDelete({
    _id: notificationId,
    recipient: userId,
  });

  if (!notification) {
    throw new AppError(
      "notification_not_found",
      "Notification not found.",
      404
    );
  }

  await emitNotificationDeleted(userId, notification._id);

  return { id: notification._id, deleted: true };
};
