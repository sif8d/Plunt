import type { ID } from "../common"
import type { PostOrder, PostSort, UserSummary } from "../entities"
import type { SettingsPreferences } from "../settings"
import type { DialogState } from "../ui/dialogs"
import type { RequestStatus, SerializedError } from "./state"

export type AuthState = {
  user: UserSummary | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  status: RequestStatus
  error: SerializedError | null
}

export type UiState = {
  sidebarCollapsed: boolean
  mobileSidebarOpen: boolean
}

export type SettingsState = {
  preferences: SettingsPreferences | null
  status: RequestStatus
  error: SerializedError | null
  lastSavedAt: string | null
}

export type ChatState = {
  activeChatId: ID | null
  search: string
}

export type PostsState = {
  sort: PostSort
  order: PostOrder
}

export type SelectionKind =
  | "chat"
  | "post"
  | "comment"
  | "message"
  | "user"
  | "file"
  | "hashtag"
  | "session"

export type SelectionState = {
  selected: Record<SelectionKind, ID | null>
  commentText: string | null
}

export type CommentsState = {
  texts: Record<ID, string>
  deleted: Record<ID, boolean>
}

export type AppState = {
  auth: AuthState
  ui: UiState
  dialogs: DialogState
  settings: SettingsState
  chat: ChatState
  posts: PostsState
  selection: SelectionState
  comments: CommentsState
}
