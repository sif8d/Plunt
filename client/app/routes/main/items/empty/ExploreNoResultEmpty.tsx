import { SearchXIcon } from "lucide-react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "../../../../components/ui/empty"

export function ExploreNoResultEmpty({
  type,
}: {
  type: "posts" | "tags" | "users"
}) {
  return (
    <Empty className="h-full">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SearchXIcon />
        </EmptyMedia>
        <EmptyDescription className="max-w-xs text-pretty">
          No {type} found.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
