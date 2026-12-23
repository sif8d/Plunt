import {
  AtSignIcon,
  BellIcon,
  BookmarkIcon,
  HeartIcon,
  LogInIcon,
  MessageCircleIcon,
  ThumbsDownIcon,
  User2Icon,
  UserCheckIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react"

import {
  useConfirmFollowRequestMutation,
  useDeleteFollowRequestMutation,
} from "~/api/users"
import { Button } from "~/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "~/components/ui/item"
import { Spinner } from "~/components/ui/spinner"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"
import type { NotificationItemProps, NotificationKind } from "~/types"

const notificationIcons: Record<NotificationKind, LucideIcon> = {
  like: HeartIcon,
  dislike: ThumbsDownIcon,
  follow: User2Icon,
  unfollow: User2Icon,
  follow_request: User2Icon,
  mention: AtSignIcon,
  comment: MessageCircleIcon,
  save: BookmarkIcon,
  follow_request_confirmation: UserCheckIcon,
  login: LogInIcon,
}

type NotificationItemComponentProps = NotificationItemProps & {
  actorId?: string | null
  isRead?: boolean
  onOpen?: () => void
  onClear?: () => void
}

function FollowRequestActions({ requesterId }: { requesterId: string }) {
  const [confirmRequest, { isLoading: confirming }] =
    useConfirmFollowRequestMutation()
  const [declineRequest, { isLoading: declining }] =
    useDeleteFollowRequestMutation()
  const busy = confirming || declining

  async function handleConfirm() {
    try {
      await confirmRequest(requesterId).unwrap()
      toastSuccess({ title: "Follow request confirmed" })
    } catch (error) {
      toastError({
        title: "Could not confirm follow request",
        description: getApiErrorMessage(error),
      })
    }
  }

  async function handleDecline() {
    try {
      await declineRequest(requesterId).unwrap()
      toastSuccess({ title: "Follow request declined" })
    } catch (error) {
      toastError({
        title: "Could not decline follow request",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <div
      className="flex items-center gap-1"
      onClick={(event) => event.stopPropagation()}
    >
      <Button
        variant="outline"
        disabled={busy}
        onClick={(event) => {
          event.stopPropagation()
          void handleDecline()
        }}
      >
        {declining ? <Spinner /> : null}
        Decline
      </Button>
      <Button
        disabled={busy}
        onClick={(event) => {
          event.stopPropagation()
          void handleConfirm()
        }}
      >
        {confirming ? <Spinner /> : null}
        Confirm
      </Button>
    </div>
  )
}

export default function NotificationItem({
  type,
  title,
  excerpt,
  dateLabel,
  actorId,
  isRead = false,
  onOpen,
  onClear,
}: NotificationItemComponentProps) {
  const Icon = notificationIcons[type] ?? BellIcon

  return (
    <Item
      variant="outline"
      className={`min-w-0 flex-nowrap items-center ${
        onOpen ? "cursor-pointer" : ""
      } ${isRead ? "opacity-70" : ""}`}
      onClick={onOpen}
    >
      <div className="flex shrink-0 items-center justify-center rounded-xl bg-muted p-3">
        <Icon size={18} />
      </div>
      <ItemContent className="min-w-0 flex-1">
        <ItemTitle className="w-full min-w-0 flex-row items-start">
          <span className={`min-w-0 truncate ${isRead ? "" : "font-semibold"}`}>
            {title}
          </span>
          <ItemDescription className="shrink-0 whitespace-nowrap">
            · {dateLabel}
          </ItemDescription>
        </ItemTitle>
      </ItemContent>
      <ItemActions className="shrink-0">
        {type === "follow_request" && actorId && (
          <FollowRequestActions requesterId={actorId} />
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Clear notification"
          title="Clear notification"
          className="text-muted-foreground"
          onClick={(event) => {
            event.stopPropagation()
            onClear?.()
          }}
        >
          <XIcon />
        </Button>
      </ItemActions>
    </Item>
  )
}
