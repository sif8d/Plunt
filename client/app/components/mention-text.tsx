import type { ReactNode } from "react"
import { Link } from "react-router"

import { Badge } from "~/components/ui/badge"

const MENTION_PATTERN = /(^|[^\w.])@([a-zA-Z0-9_.]{3,30})/g

export default function MentionText({
  text,
  className,
}: {
  text: string
  className?: string
}) {
  const nodes: ReactNode[] = []
  let cursor = 0

  for (const match of text.matchAll(MENTION_PATTERN)) {
    const index = match.index ?? 0
    const prefix = match[1] ?? ""
    const rawUsername = match[2] ?? ""
    const username = rawUsername.replace(/[._]+$/, "")

    if (username.length < 3) {
      continue
    }

    const mentionStart = index + prefix.length

    if (mentionStart > cursor) {
      nodes.push(text.slice(cursor, mentionStart))
    }

    nodes.push(
      <Badge
        key={`mention-${mentionStart}`}
        variant="secondary"
        className="mx-0.5 h-auto py-0 align-baseline"
      >
        <Link
          to={`/profile?username=${encodeURIComponent(username.toLowerCase())}`}
          className="hover:underline"
        >
          @{username}
        </Link>
      </Badge>
    )

    cursor = mentionStart + 1 + username.length
  }

  if (cursor < text.length) {
    nodes.push(text.slice(cursor))
  }

  if (nodes.length === 0) {
    return <>{text}</>
  }

  return <span className={className}>{nodes}</span>
}
