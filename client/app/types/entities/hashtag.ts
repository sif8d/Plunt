import type { ID } from "../common"
import type { ExploreTab } from "../ui/navigation"

export type Hashtag = {
  id: ID
  name: string
  createdAt: string
  postCount: number
}

export type TagSuggestion = {
  name: string
  description?: string
  postCount?: number
}

export type ExploreResultType = ExploreTab

export type ExploreResult = {
  id: ID
  type: ExploreResultType
  name: string
  src?: string
  alt?: string
  meta?: string
}
