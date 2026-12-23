import { cn } from "cn"
import { SearchIcon } from "lucide-react"
import { useState, type FormEvent } from "react"

import { Button } from "~/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "~/components/ui/input-group"
import InfiniteScrollSentinel from "~/components/infinite-scroll-sentinel"
import type { ApiChat } from "~/types"
import ChatUser from "../../items/chat/ChatUser"
import ChatSidebarEmpty from "./ChatSidebarEmpty"

export function ChatSidebarTabs({
  chats,
  activeChatId,
  onSelectChat,
  hasNextPage = false,
  isFetching = false,
  onLoadMore,
  className,
}: {
  chats: ApiChat[]
  activeChatId?: string | null
  onSelectChat: (chat: ApiChat) => void
  hasNextPage?: boolean
  isFetching?: boolean
  onLoadMore?: () => void
  className?: string
}) {
  const [search, setSearch] = useState("")
  const [query, setQuery] = useState("")

  const filteredChats = chats.filter(chat => {
    if (!query) return true
    return (
      chat.name.toLowerCase().includes(query) ||
      chat.username.toLowerCase().includes(query) ||
      chat.lastMessagePreview.toLowerCase().includes(query)
    )
  })

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setQuery(search.trim().toLowerCase())
  }

  return (
    <div
      className={cn(
        "flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden",
        className
      )}
    >
      <div className="shrink-0 p-2">
        <form className="flex items-center gap-2" onSubmit={handleSearch}>
          <InputGroup className="min-w-0 flex-1">
            <InputGroupInput
              placeholder="Search chats..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
          </InputGroup>
          <Button
            type="submit"
            size="icon"
            aria-label="Search chats"
            title="Search chats"
          >
            <SearchIcon />
          </Button>
        </form>
      </div>

      <div className="min-h-0 flex-1 scrollbar-thin scrollbar-thumb-border overflow-y-scroll px-2 pb-2">
        <div className="flex flex-col gap-2 py-1">
          {filteredChats.length > 0 ? (
            filteredChats.map(chat => (
              <ChatUser
                key={chat.id}
                chatId={chat.id}
                name={chat.name}
                description={chat.lastMessagePreview}
                avatar={chat.avatar}
                unreadCount={chat.unreadCount}
                lastMessageAt={chat.lastMessageAt}
                active={activeChatId === chat.id}
                onSelect={() => onSelectChat(chat)}
              />
            ))
          ) : chats.length === 0 ? (
            <ChatSidebarEmpty />
          ) : (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No chats match your search.
            </p>
          )}
          <InfiniteScrollSentinel
            hasNextPage={hasNextPage}
            isFetching={isFetching}
            onLoadMore={() => onLoadMore?.()}
          />
        </div>
      </div>
    </div>
  )
}
