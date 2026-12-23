import { useState } from "react"
import { useSearchParams } from "react-router"

import { useGetChatQuery, useGetChatsQuery } from "~/api/chat"
import { Card, CardDescription } from "~/components/ui/card"
import { Spinner } from "~/components/ui/spinner"
import { setSelectedId } from "~/features/selection/selection-slice"
import { useAccumulatedItems } from "~/hooks/use-accumulated-items"
import { useMediaQuery } from "~/hooks/use-media-query"
import { useAppDispatch } from "~/store/hooks"
import type { ActiveChat, ApiChat } from "~/types"
import ChatConversation from "./ChatConversation"
import { ChatSidebarTabs } from "./ChatSidebar"

const toActiveChat = (chat: ApiChat): ActiveChat => ({
  id: chat.id,
  name: chat.name,
  username: chat.username,
  description: chat.lastMessagePreview,
  avatar: chat.avatar,
  otherUserId: chat.otherUser.id,
  unreadCount: chat.unreadCount,
  isBlocked: chat.isBlocked,
})

export default function Chat() {
  const dispatch = useAppDispatch()
  const isWideScreen = useMediaQuery("(min-width: 1280px)")
  const [searchParams, setSearchParams] = useSearchParams()
  const [page, setPage] = useState(1)
  const { data, currentData, isLoading, isError, isFetching } =
    useGetChatsQuery({ page, limit: 20 })
  const chats = useAccumulatedItems(currentData?.items, page)
  const requestedChatId = searchParams.get("chatId")
  const selectedChatId = requestedChatId
  const selectedFromList = chats.find((chat) => chat.id === selectedChatId)
  const { data: fetchedChat } = useGetChatQuery(selectedChatId ?? "", {
    skip: !selectedChatId || Boolean(selectedFromList),
  })
  const selectedChatSource = selectedFromList ?? fetchedChat ?? null
  const selectedChat = selectedChatSource
    ? toActiveChat(selectedChatSource)
    : null

  function handleSelectChat(chat: ApiChat) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      next.set("chatId", chat.id)
      return next
    })
    dispatch(setSelectedId({ type: "chat", id: chat.id }))
  }

  function handleBack() {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      next.delete("chatId")
      return next
    })
    dispatch(setSelectedId({ type: "chat", id: null }))
  }

  const placeholder = (
    <Card className="flex h-full w-full items-center justify-center rounded-2xl bg-transparent p-6">
      <CardDescription>
        Select a chat or start a new one from a public user&apos;s profile.
      </CardDescription>
    </Card>
  )

  return (
    <div className="h-full w-full min-w-0">
      {isLoading && chats.length === 0 ? (
        <div className="flex h-full items-center justify-center">
          <Spinner />
        </div>
      ) : isError && !data && chats.length === 0 ? (
        <div className="flex h-full items-center justify-center p-2">
          <Card className="bg-transparent ring-0">
            <CardDescription>Could not load chats.</CardDescription>
          </Card>
        </div>
      ) : isWideScreen ? (
        <div className="flex h-full w-full min-w-0 flex-row p-2">
          <div className="h-full min-h-0 w-sm min-w-sm shrink-0 overflow-hidden">
            <ChatSidebarTabs
              chats={chats}
              activeChatId={selectedChatId}
              onSelectChat={handleSelectChat}
              hasNextPage={Boolean(data?.meta.hasNextPage) && !isError}
              isFetching={isFetching}
              onLoadMore={() => setPage((current) => current + 1)}
            />
          </div>
          {selectedChat ? (
            <ChatConversation key={selectedChat.id} chat={selectedChat} />
          ) : (
            placeholder
          )}
        </div>
      ) : !selectedChat ? (
        <div className="flex h-full w-full flex-col p-2">
          <ChatSidebarTabs
            chats={chats}
            activeChatId={selectedChatId}
            onSelectChat={handleSelectChat}
            hasNextPage={Boolean(data?.meta.hasNextPage) && !isError}
            isFetching={isFetching}
            onLoadMore={() => setPage((current) => current + 1)}
            className="w-full"
          />
        </div>
      ) : (
        <div className="flex h-full w-full flex-col p-2">
          <ChatConversation
            key={selectedChat.id}
            chat={selectedChat}
            onBack={handleBack}
          />
        </div>
      )}
    </div>
  )
}
