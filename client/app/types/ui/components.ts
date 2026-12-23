import type { ReactElement, ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

export type RenderComponent = ReactElement

export type RenderableContent = ReactNode

export type AppIcon = LucideIcon

export type MenuActionItem<TValue extends string = string> = {
  value?: TValue
  label: string
  icon?: AppIcon
  description?: string
  destructive?: boolean
  disabled?: boolean
  onClick?: () => void
  onclick?: () => void
}

export type IconActionItem<TValue extends string = string> =
  MenuActionItem<TValue> & {
    icon: AppIcon
    variant?: "default" | "destructive"
  }

export type ListItem = {
  text: string
  date: string
  icon: string
}

export type AttachmentListItem = {
  name: string
  meta: string
  icon?: AppIcon
  src?: string
  url?: string
}

export type DescriptionEditorProps = {
  id?: string
  value: string
  onChange: (text: string) => void
}

export type EmptyStateProps<TValue extends string = string> = {
  disabled?: boolean
  value?: TValue
}

export type ScrollContentProps<TValue extends string = string> = {
  content?: "flex" | "grid"
  value: TValue
}

export type NavItem<TValue extends string = string> = {
  title: string
  url: string
  value?: TValue
  icon?: AppIcon
}
