import type { ID, SelectOption } from "../common"

export type Gender = "male" | "female" | "unknown" | "none"

export type NullableGender = Gender | null

export type GenderOption = SelectOption<Gender>

export type FollowState = "none" | "following" | "pending" | "blocked"

export type UserIdentity = {
  id: ID
  name?: string
  username?: string
  avatar: string
  email?: string
}

export type UserSummary = UserIdentity & {
  username: string
}

export type ChatUser = UserSummary & {
  description?: string
  chatUrl?: string
  isOnline?: boolean
}

export type AccountAboutInfo = {
  username: string
  accountCreatedOn: string
  accountBasedOn: string
  formerUsernamesCount: number
}
