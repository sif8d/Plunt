import type { ID } from "../common"

export type ChatType = "direct"

export type Chat = {
  id: ID
  type: ChatType
  name: string
  username?: string
  description?: string
  avatar: string
  chatUrl?: string
  participantIds: ID[]
  unreadCount?: number
  lastMessageAt?: string | null
  lastMessagePreview?: string
}

export type MessageOwner = "user" | "other"

export type MessageStatus = "sending" | "sent" | "delivered" | "read" | "failed"

export type BubbleAlign = "start" | "end"

export type BubbleVariant = "muted" | "default"

export type ChatMessage = {
  id: ID
  chatId: ID
  senderId?: ID
  content: string
  align: BubbleAlign
  variant: BubbleVariant
  createdAt: string
  status?: MessageStatus
  attachmentIds: ID[]
}

export type ChatAction =
  "delete" | "report" | "mute" | "block" | "copy" | "reply" | "edit"
