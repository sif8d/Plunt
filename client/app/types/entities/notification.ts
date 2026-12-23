import type { ID } from "../common"

export type NotificationKind =
  | "like"
  | "dislike"
  | "follow"
  | "unfollow"
  | "follow_request"
  | "mention"
  | "comment"
  | "save"
  | "follow_request_confirmation"
  | "login"

export type AppNotification = {
  id: ID
  type: NotificationKind
  title: string
  excerpt?: string
  createdAt: Date
  dateLabel: string
  targetUrl?: string
  actorId?: ID
}
