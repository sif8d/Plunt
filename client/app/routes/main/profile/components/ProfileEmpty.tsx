import { UserLockIcon } from "lucide-react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../../../components/ui/empty"

export default function ProfileEmpty({
  value,
  username,
}: {
  value: "private" | "empty"
  username: string
}) {
  return (
    <Empty className="h-full">
      <EmptyHeader>
        {value == "private" && (
          <EmptyMedia variant="icon">
            <UserLockIcon />
          </EmptyMedia>
        )}
        <EmptyTitle>
          {value == "private"
            ? "This profile is private."
            : `@${username} hasn’t posted`}
        </EmptyTitle>
        <EmptyDescription className="max-w-xs text-pretty">
          {value == "private"
            ? `Send a follow request to see @${username}'s posts.`
            : "When they do, their posts will show up here."}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
