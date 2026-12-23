import { ArrowLeftIcon, User2Icon } from "lucide-react"
import { Link } from "react-router"
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "~/components/ui/avatar"
import { Button } from "~/components/ui/button"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "~/components/ui/item"
import type { ActiveChat } from "~/types"
import ChatEllipsisActions from "./ChatEllipsisActions"

export default function ChatHeader({
  chat,
  onBack,
  isOnline = false,
}: {
  chat: ActiveChat
  onBack?: () => void
  isOnline?: boolean
}) {
  const profileUrl = chat.username
    ? `/profile?username=${encodeURIComponent(chat.username)}`
    : undefined

  return (
    <Item className="w-full flex-nowrap gap-2 rounded-none border-0 px-3 py-2">
      {onBack && (
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground xl:hidden"
          aria-label="Back to chats"
          onClick={onBack}
        >
          <ArrowLeftIcon />
        </Button>
      )}
      <ItemMedia className="self-center">
        <Avatar size="lg">
          <AvatarImage src={chat.avatar} alt={chat.name} />
          <AvatarFallback>
            <User2Icon className="text-muted-foreground" />
          </AvatarFallback>
          {isOnline && <AvatarBadge className="bg-green-600 dark:bg-green-800" />}
        </Avatar>
      </ItemMedia>

      <ItemContent className="min-w-0 gap-0">
        <ItemTitle className="w-full min-w-0">
          {profileUrl ? (
            <Link to={profileUrl} className="block min-w-0 truncate">
              {chat.name}
            </Link>
          ) : (
            <span className="block min-w-0 truncate">{chat.name}</span>
          )}
        </ItemTitle>
        <ItemDescription className="line-clamp-1 text-xs">
          {isOnline ? "Online" : "Offline"}
        </ItemDescription>
      </ItemContent>

      <ChatEllipsisActions
        chatId={chat.id}
        userId={chat.otherUserId}
        isBlocked={chat.isBlocked}
      />
    </Item>
  )
}
