import type { ID } from "../common"
import type { MediaAsset } from "./media"

export type PostVisibility = "public" | "followers" | "private"

export type PostSort = "oldest" | "newest"

export type PostOrder =
  "popular" | "newest" | "most_liked" | "oldest" | "most_disliked"

export type PostAction = "like" | "dislike" | "comments" | "saves"

export type Reaction = {
  emoji: string
  count?: number
  userIds?: ID[]
}

export type PostMedia = {
  images: MediaAsset[]
}

export type PostAdvancedSettings = {
  hideLikes: boolean
  hideDislikes: boolean
  disableComments: boolean
  disableSaving: boolean
}

export type Post = {
  id: ID
  authorId: ID
  title?: string
  body: string
  createdAt: string
  views: number
  visibility: PostVisibility
  media?: PostMedia
  commentsEnabled: boolean
  savingEnabled: boolean
  reactions: Reaction[]
}

export type PostDraft = {
  title: string
  description: string
  attachments: ID[]
  advanced: PostAdvancedSettings
}
