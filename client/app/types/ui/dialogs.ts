import type { ID } from "../common"

export type DialogName =
  | "sidebar"
  | "createPost"
  | "faq"
  | "reportIssue"
  | "logout"
  | "deleteChat"
  | "reportChat"
  | "reportPost"
  | "muteUser"
  | "blockUser"
  | "deleteMessage"
  | "deletePost"
  | "editComment"
  | "deleteComment"
  | "mediaPreview"
  | "reportHashtag"
  | "deleteFile"
  | "aboutProfile"
  | "followers"
  | "cookieSettings"
  | "countries"
  | "activeSessions"
  | "changeEmail"
  | "deactivateAccount"
  | "deleteAccount"
  | "resetPassword"

export type DialogContext = {
  chatId?: ID
  messageId?: ID
  userId?: ID
  postId?: ID
  commentId?: ID
  fileId?: ID
  hashtagId?: ID
  sessionId?: ID
  tab?: string
  entityId?: string
}

export type DialogState = {
  dialog: DialogName | null
  isOpen: boolean
  context: DialogContext | null
}
