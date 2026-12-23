import type { ID } from "../common"
import type { ActivityTab } from "../ui/navigation"

export type CommentAction = "like" | "dislike" | "reply" | "edit" | "delete"

export type Comment = {
  id: ID
  postId: ID
  authorId: ID
  parentId?: ID
  text: string
  date: string
  edited: boolean
  isMine: boolean
}

export type ActivityEntry = {
  id: ID
  kind: ActivityTab
  text: string
  date: string
  edited: boolean
}
