import { SearchIcon } from "lucide-react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "~/components/ui/empty"
import type { ExploreTab } from "~/types"

const copy: Record<
  ExploreTab,
  { title: string; description: string }
> = {
  posts: {
    title: "Search posts",
    description:
      "Enter keywords above and click the search button to find posts.",
  },
  tags: {
    title: "Search tags",
    description:
      "Enter a hashtag or keyword above and click the search button to find tags.",
  },
  users: {
    title: "Search people",
    description:
      "Enter a name or username above and click the search button to find people.",
  },
}

export function ExploreSearchPrompt({ type }: { type: ExploreTab }) {
  const content = copy[type]

  return (
    <Empty className="h-full">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SearchIcon />
        </EmptyMedia>
        <EmptyTitle>{content.title}</EmptyTitle>
        <EmptyDescription className="max-w-xs text-pretty">
          {content.description}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
