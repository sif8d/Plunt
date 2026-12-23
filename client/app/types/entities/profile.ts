import type { Post } from "./post"
import type { AccountAboutInfo, UserSummary } from "./user"

export type ProfileStats = {
  postsCount: number
  followersCount: number
  followingCount: number
}

export type Country = {
  name: string
  iso: string
}

export type FollowersTab = "Followers" | "Following"

export type ProfilePostOrder =
  | "newest"
  | "oldest"
  | "most_liked"
  | "most_viewed"
  | "most_disliked"

export type ProfileEmptyState = "private" | "empty"

export type ProfileUser = UserSummary & {
  displayName: string
  bio?: string
  isPrivate: boolean
  isSelf: boolean
  isActive: boolean
  stats: ProfileStats
  about?: AccountAboutInfo
  posts?: Post[]
}
