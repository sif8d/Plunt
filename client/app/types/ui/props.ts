import type { TagSuggestion } from "../entities/hashtag"
import type { Chat } from "../entities/chat"
import type { AppNotification } from "../entities/notification"
import type { FollowersTab, ProfileEmptyState } from "../entities/profile"
import type {
  AppIcon,
  EmptyStateProps,
  ListItem,
  RenderComponent,
  ScrollContentProps,
} from "./components"
import type { ActivityTab, ExploreTab, NotificationsTab } from "./navigation"

export type UserItemProps = {
  username: string
  avatar: string
}

export type ChatUserProps = Pick<
  Chat,
  "name" | "description" | "avatar" | "chatUrl"
>

export type NotificationItemProps = Pick<
  AppNotification,
  "type" | "title" | "excerpt" | "dateLabel"
>

export type UserListEmptyProps = {
  icon: AppIcon
  title: string
  description: string
}

export type NavUserProps = {
  name: string
  email: string
  avatar: string
}

export type TagItemProps = {
  email: string
}

export type TagSuggestionProps = TagSuggestion

export type FileItemProps = ListItem

export type CommentItemProps = ListItem

export type ActivityEmptyProps = EmptyStateProps<ActivityTab>

export type NotificationsEmptyProps = EmptyStateProps<NotificationsTab>

export type ExploreNoResultEmptyProps = {
  type: ExploreTab
}

export type ActivityScrollContentProps = ScrollContentProps<ActivityTab>

export type ExploreScrollContentProps = ScrollContentProps<ExploreTab>

export type FollowersDialogProps = {
  value: FollowersTab
}

export type ProfileEmptyProps = {
  value: ProfileEmptyState
  username: string
}

export type RenderComponentProps = {
  renderComponent: RenderComponent
}

export type RenderProps = {
  render: RenderComponent
}

export type CountriesDialogProps = {
  id?: string
}

export type BubbleEllipsisDropdownProps = {
  type: "user" | "other"
}
