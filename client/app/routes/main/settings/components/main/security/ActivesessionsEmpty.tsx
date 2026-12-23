import { EarthIcon } from "lucide-react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../../../../../components/ui/empty"

export default function ActiveSessionsEmpty() {
  return (
    <Empty className="h-full">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <EarthIcon />
        </EmptyMedia>
        <EmptyTitle>No active sessions.</EmptyTitle>
        <EmptyDescription className="max-w-xs text-pretty">
          There is no other active sessions except this one.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
