import type { INotification } from "./notification.type.ts";

const formatDateLabel = (date: Date): string => {
  const diffMs = Math.max(0, Date.now() - date.getTime());
  const minutes = Math.floor(diffMs / 60_000);

  if (minutes < 1) {
    return "now";
  }

  if (minutes < 60) {
    return `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours}h`;
  }

  const days = Math.floor(hours / 24);

  if (days === 1) {
    return "Yesterday";
  }

  return `${days}d`;
};

export const serializeNotification = (notification: INotification) => ({
  id: notification._id,
  type: notification.type,
  title: notification.title,
  excerpt: notification.excerpt ?? "",
  createdAt: notification.createdAt,
  dateLabel: formatDateLabel(notification.createdAt),
  targetUrl: notification.targetUrl ?? "",
  actorId: notification.actor ? notification.actor.toString() : null,
  readAt: notification.readAt,
  isRead: notification.readAt !== null,
});
