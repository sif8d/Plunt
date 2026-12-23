import { User2Icon, XIcon } from "lucide-react"
import type { MouseEvent } from "react"

import MentionText from "~/components/mention-text"
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar"
import { setSelectedId } from "~/features/selection/selection-slice"
import { useDialog } from "~/hooks/use-dialog"
import { formatRelativeDate } from "~/lib/format"
import { useAppDispatch } from "~/store/hooks"
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentTitle,
  AttachmentTrigger,
} from "../../../../components/ui/attachment"

export default function ChatUser({
  chatId,
  name,
  description,
  avatar,
  unreadCount = 0,
  lastMessageAt,
  active = false,
  onSelect,
}: {
  chatId?: string
  name: string
  description?: string
  avatar: string
  unreadCount?: number
  lastMessageAt?: string | null
  active?: boolean
  onSelect?: () => void
}) {
  const dispatch = useAppDispatch()
  const deleteChatDialog = useDialog("deleteChat")

  function handleDelete(event: MouseEvent) {
    event.stopPropagation()
    if (!chatId) return
    dispatch(setSelectedId({ type: "chat", id: chatId }))
    deleteChatDialog.open()
  }

  const timeLabel = lastMessageAt ? formatRelativeDate(lastMessageAt) : ""
  const meta = description
    ? `${description}${timeLabel ? ` · ${timeLabel}` : ""}`
    : timeLabel

  return (
    <Attachment className={active ? "w-full bg-muted/50" : "w-full"}>
      <Avatar>
        <AvatarImage src={avatar} alt={name} />
        <AvatarFallback>
          <User2Icon className="text-muted-foreground" />
        </AvatarFallback>
      </Avatar>

      <AttachmentContent className="min-w-0">
        <AttachmentTitle className="flex items-center gap-2 truncate">
          <span className="truncate">{name}</span>
          {unreadCount > 0 && (
            <span className="flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] leading-none font-medium text-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </AttachmentTitle>
        <AttachmentDescription className="line-clamp-1">
          <MentionText text={meta || "No messages yet"} />
        </AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction
          onClick={handleDelete}
          className="text-muted-foreground"
          aria-label={`Delete chat with ${name}`}
        >
          <XIcon />
        </AttachmentAction>
      </AttachmentActions>
      <AttachmentTrigger
        aria-label={`Open chat with ${name}`}
        onClick={() => {
          if (chatId) dispatch(setSelectedId({ type: "chat", id: chatId }))
          onSelect?.()
        }}
      />
    </Attachment>
  )
}
