export type SettingsSection =
  | "profile"
  | "general"
  | "notifications"
  | "security"
  | "privacy"
  | "messages"
  | "data"

export type ActivityTab = "likes" | "saved" | "dislikes" | "comments"

export type ExploreTab = "posts" | "tags" | "users"

export type NotificationsTab =
  "all" | "follows" | "mentions" | "your_content" | "logs"

export type RouteParamName = "section" | "tab"

export type RouteParamValue =
  SettingsSection | ActivityTab | ExploreTab | NotificationsTab

export type RouteParamOption<TValue extends string = RouteParamValue> = {
  value: TValue
  label: string
}

export type RouteParamConfig<TValue extends string = RouteParamValue> = {
  param: RouteParamName
  title: string
  defaultValue: TValue
  options: readonly RouteParamOption<TValue>[]
}

export type RouteParamLocation = {
  pathname: string
  search: string
  hash: string
}
