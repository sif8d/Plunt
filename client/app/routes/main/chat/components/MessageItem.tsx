import { cx } from "class-variance-authority"
import { useState, type ReactNode } from "react"

import { Bubble, BubbleContent } from "~/components/ui/bubble"
import BubbleEllipsisDropdown from "./BubbleEllipsisDropdown"

type ChatMessageVariant =
  | "default"
  | "secondary"
  | "muted"
  | "tinted"
  | "outline"
  | "ghost"
  | "destructive"

type ChatMessageProps = {
  align?: "start" | "end"
  variant?: ChatMessageVariant
  message?: string
  messageId?: string
  children: ReactNode
  bubbleClassName?: string
  contentClassName?: string
}

export default function MessageItem({
  align = "start",
  variant = "muted",
  message = "",
  messageId,
  children,
  bubbleClassName,
  contentClassName,
}: ChatMessageProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const isOwn = align === "end"

  return (
    <Bubble
      align={align}
      variant={variant}
      data-menu-open={menuOpen}
      className={cx("transition-opacity", bubbleClassName)}
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("a,button")) {
          return
        }

        setMenuOpen((open) => !open)
      }}
    >
      <BubbleContent className={contentClassName}>{children}</BubbleContent>

      <div
        className={cx(
          "pointer-events-none absolute top-1 flex items-center opacity-0 transition-opacity group-hover/message:pointer-events-auto group-hover/message:opacity-100 focus-within:pointer-events-auto focus-within:opacity-100",
          menuOpen && "pointer-events-auto opacity-100",
          isOwn ? "right-full pr-1" : "left-full pl-1"
        )}
        onClick={(event) => event.stopPropagation()}
      >
        <BubbleEllipsisDropdown
          type={isOwn ? "user" : "other"}
          message={message}
          messageId={messageId}
        />
      </div>
    </Bubble>
  )
}
