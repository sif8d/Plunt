import type { ActivityTab } from "../ui/navigation"

export type ContentLayout = "flex" | "grid"

export type ActivityViewItem = {
  content: ContentLayout
  value: ActivityTab
}
