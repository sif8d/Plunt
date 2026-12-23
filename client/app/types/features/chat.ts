export type ActiveChat = {
  id: string
  name: string
  username?: string
  description?: string
  avatar: string
  otherUserId?: string
  unreadCount?: number
  isBlocked?: boolean
}

export type ReportChatReason =
  | "spam"
  | "harassment"
  | "hate-speech"
  | "scam"
  | "inappropriate-content"
  | "impersonation"
  | "other"

export type ChatComposerMode =
  | {
      type: "reply"
      message: string
      messageId?: string
      senderName?: string
    }
  | { type: "edit"; message: string; messageId?: string }
