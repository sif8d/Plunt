import {
  AtSignIcon,
  BellIcon,
  BellOffIcon,
  GalleryVerticalIcon,
  LogInIcon,
  User2Icon,
} from "lucide-react"

import { Link } from "react-router"
import { Button } from "../../../../components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../../../components/ui/empty"

export default function NotificationsEmpty({
  value,
  disabled,
}: {
  disabled?: boolean
  value?: "all" | "follows" | "mentions" | "your_content" | "logs"
}) {
  return (
    <Empty className="h-full">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          {disabled ? (
            <BellOffIcon />
          ) : value == "all" ? (
            <BellIcon />
          ) : value == "follows" ? (
            <User2Icon />
          ) : value == "mentions" ? (
            <AtSignIcon />
          ) : value == "your_content" ? (
            <GalleryVerticalIcon />
          ) : (
            <LogInIcon />
          )}
        </EmptyMedia>
        <EmptyTitle>
          {disabled ? "Notifications are disabled" : "No notifications yet"}
        </EmptyTitle>
        <EmptyDescription className="max-w-xs text-pretty">
          {disabled
            ? "You've disabled notifications on app."
            : "You're all caught up. New notifications will appear here."}
        </EmptyDescription>
      </EmptyHeader>
      {disabled && (
        <EmptyContent>
          <Link to="/settings?section=notifications">
            <Button variant="outline">Enable</Button>
          </Link>
        </EmptyContent>
      )}
    </Empty>
  )
}
