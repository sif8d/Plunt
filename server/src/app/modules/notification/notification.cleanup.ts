import type { Types } from "mongoose";

import { Notification } from "./notification.model.ts";
import { emitNotificationsChanged } from "./notification.realtime.ts";
import type { NotificationKind } from "./notification.type.ts";

const deleteWithChangeEvent = async (
  filter: Record<string, unknown>,
  reason: string
): Promise<void> => {
  const recipients = await Notification.distinct("recipient", filter);

  await Notification.deleteMany(filter);

  if (recipients.length > 0) {
    await emitNotificationsChanged(
      recipients as Array<Types.ObjectId | string>,
      reason
    );
  }
};

export const deleteNotificationsForPosts = async (
  postIds: Types.ObjectId[]
): Promise<void> => {
  if (postIds.length === 0) {
    return;
  }

  await deleteWithChangeEvent({ post: { $in: postIds } }, "post_deleted");
};

export const deleteNotificationsForComments = async (
  commentIds: Types.ObjectId[]
): Promise<void> => {
  if (commentIds.length === 0) {
    return;
  }

  await deleteWithChangeEvent(
    { comment: { $in: commentIds } },
    "comment_deleted"
  );
};

export const deleteNotificationsForUser = async (
  userId: Types.ObjectId
): Promise<void> => {
  await deleteWithChangeEvent(
    { $or: [{ recipient: userId }, { actor: userId }] },
    "user_deleted"
  );
};

export const deleteNotificationsBetweenUsers = async (
  userId: Types.ObjectId,
  targetId: Types.ObjectId
): Promise<void> => {
  await deleteWithChangeEvent(
    {
      $or: [
        { recipient: userId, actor: targetId },
        { recipient: targetId, actor: userId },
      ],
    },
    "blocked"
  );
};

/**
 * Removes unread notifications that a user's action created, e.g. when a
 * like is undone. Read notifications are kept as history.
 */
export const deleteUnreadActionNotifications = async ({
  recipientId,
  actorId,
  types,
  postId,
}: {
  recipientId: Types.ObjectId;
  actorId: Types.ObjectId;
  types: NotificationKind[];
  postId: Types.ObjectId;
}): Promise<void> => {
  if (types.length === 0) {
    return;
  }

  await deleteWithChangeEvent(
    {
      recipient: recipientId,
      actor: actorId,
      type: { $in: types },
      post: postId,
      readAt: null,
    },
    "action_undone"
  );
};

export const deleteUnreadFollowRequestNotification = async (
  recipientId: Types.ObjectId,
  actorId: Types.ObjectId
): Promise<void> => {
  await deleteWithChangeEvent(
    {
      recipient: recipientId,
      actor: actorId,
      type: "follow_request",
      readAt: null,
    },
    "follow_request_removed"
  );
};

export const deleteUnreadFollowRequestNotificationsBetweenUsers = async (
  userId: Types.ObjectId,
  otherUserId: Types.ObjectId
): Promise<void> => {
  await deleteWithChangeEvent(
    {
      type: "follow_request",
      readAt: null,
      $or: [
        { recipient: userId, actor: otherUserId },
        { recipient: otherUserId, actor: userId },
      ],
    },
    "follow_request_removed"
  );
};
