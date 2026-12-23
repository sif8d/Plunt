import { User2Icon } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { Link } from "react-router"

import { useGetChatMessagesQuery, useMarkChatReadMutation } from "~/api/chat"
import InfiniteScrollSentinel from "~/components/infinite-scroll-sentinel"
import MentionText from "~/components/mention-text"
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar"
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageGroup,
} from "~/components/ui/message"
import { MessageScrollerItem } from "~/components/ui/message-scroller"
import { Spinner } from "~/components/ui/spinner"
import { useAccumulatedItems } from "~/hooks/use-accumulated-items"
import { useInView } from "~/hooks/use-in-view"
import { getTextDirection } from "~/lib/text-direction"
import { useAppSelector } from "~/store/hooks"
import type { ApiChatMessage } from "~/types"
import MessageItem from "./MessageItem"

function MessageAttachments({ urls }: { urls: string[] }) {
  if (urls.length === 0) return null

  return (
    <div
      className={`mt-1 grid gap-1 ${
        urls.length === 1 ? "grid-cols-1" : "grid-cols-2"
      }`}
    >
      {urls.map((url, index) => (
        <a
          key={`${url}-${index}`}
          href={url}
          target="_blank"
          rel="noreferrer"
          className="block overflow-hidden rounded-lg border border-current/15"
        >
          <img
            src={url}
            alt={`Attachment ${index + 1}`}
            loading="lazy"
            className="max-h-64 w-full min-w-32 object-cover transition-transform hover:scale-[1.02]"
          />
        </a>
      ))}
    </div>
  )
}

function MessageReadSentinel({
  messageId,
  enabled,
  onSeen,
}: {
  messageId: string
  enabled: boolean
  onSeen: (messageId: string) => void
}) {
  const sentinelRef = useInView<HTMLDivElement>(enabled, () =>
    onSeen(messageId)
  )

  return (
    <div
      ref={sentinelRef}
      data-slot="message-read-sentinel"
      data-message-id={messageId}
      aria-hidden="true"
      className="pointer-events-none h-px w-full"
    />
  )
}

function ChatMessageRow({
  message,
  isUnread,
  showReadReceipt,
  onSeen,
}: {
  message: ApiChatMessage
  isUnread: boolean
  showReadReceipt: boolean
  onSeen: (messageId: string) => void
}) {
  const align = message.isMine ? "end" : "start"
  const profileUrl = message.sender.username
    ? `/profile?username=${encodeURIComponent(message.sender.username)}`
    : undefined

  return (
    <MessageScrollerItem messageId={message.id} scrollAnchor={message.isMine}>
      <MessageReadSentinel
        messageId={message.id}
        enabled={isUnread}
        onSeen={onSeen}
      />
      <MessageGroup>
        <Message align={align}>
          {!message.isMine && (
            <MessageAvatar>
              <Link to={profileUrl ?? "#"} className="shrink-0">
                <Avatar>
                  <AvatarImage
                    src={message.sender.avatar}
                    alt={message.sender.name}
                  />
                  <AvatarFallback>
                    <User2Icon size={18} className="text-muted-foreground" />
                  </AvatarFallback>
                </Avatar>
              </Link>
            </MessageAvatar>
          )}
          <MessageContent>
            <MessageItem
              align={align}
              variant={message.isMine ? "default" : "muted"}
              message={message.body}
              messageId={message.id}
            >
              {message.replyTo && (
                <div className="mb-1 border-l-2 border-current/40 pl-2 text-xs opacity-75">
                  <div className="line-clamp-1">
                    {message.replyTo.body ? (
                      <MentionText text={message.replyTo.body} />
                    ) : message.replyTo.hasAttachments ? (
                      "Attachment"
                    ) : (
                      ""
                    )}
                  </div>
                </div>
              )}
              {message.body && (
                <span
                  dir={getTextDirection(message.body)}
                  className="whitespace-pre-wrap"
                >
                  <MentionText text={message.body} />
                </span>
              )}
              {message.attachments.length > 0 && (
                <MessageAttachments urls={message.attachments} />
              )}
              {!message.body && message.attachments.length === 0 && (
                <span className="text-muted-foreground">Empty message</span>
              )}
              {message.isEdited && (
                <span className="ms-2 text-[10px] opacity-60">edited</span>
              )}
            </MessageItem>
            {message.isMine && showReadReceipt && (
              <div className="mt-0.5 text-end text-[10px] text-muted-foreground">
                Read
              </div>
            )}
          </MessageContent>
        </Message>
      </MessageGroup>
    </MessageScrollerItem>
  )
}

function TypingIndicator() {
  return (
    <MessageScrollerItem
      messageId="typing-indicator"
      data-slot="typing-indicator"
      className="flex justify-start"
    >
      <div
        className="flex w-fit items-center rounded-full bg-muted px-3 py-1.5 text-xs text-muted-foreground"
        role="status"
        aria-label="Typing"
      >
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="size-1.5 animate-pulse rounded-full bg-current [animation-delay:0ms]" />
          <span className="size-1.5 animate-pulse rounded-full bg-current [animation-delay:175ms]" />
          <span className="size-1.5 animate-pulse rounded-full bg-current [animation-delay:250ms]" />
        </span>
      </div>
    </MessageScrollerItem>
  )
}

export default function MessagesArea({
  chatId,
  isTyping = false,
}: {
  chatId: string
  isTyping?: boolean
}) {
  const currentUserId = useAppSelector((state) => state.auth.user?.id)
  const [page, setPage] = useState(1)
  useEffect(() => {
    setPage(1)
  }, [chatId])
  const { data, currentData, isLoading, isError, isFetching } =
    useGetChatMessagesQuery({
      chatId,
      page,
      limit: 50,
      order: "newest",
    })
  const allMessages = useAccumulatedItems(currentData?.items, page, chatId)
  const [markChatRead] = useMarkChatReadMutation()
  const pendingIds = useRef<Set<string>>(new Set())
  const flushTimer = useRef<number | null>(null)

  const handleSeen = useCallback(
    (messageId: string) => {
      pendingIds.current.add(messageId)

      if (flushTimer.current !== null) {
        return
      }

      flushTimer.current = window.setTimeout(() => {
        flushTimer.current = null
        const messageIds = [...pendingIds.current]
        pendingIds.current.clear()

        if (messageIds.length === 0) {
          return
        }

        void markChatRead({ chatId, messageIds }).catch(() => {
          messageIds.forEach((id) => pendingIds.current.add(id))
        })
      }, 100)
    },
    [chatId, markChatRead]
  )

  useEffect(() => {
    return () => {
      if (flushTimer.current !== null) {
        window.clearTimeout(flushTimer.current)
        flushTimer.current = null
      }
    }
  }, [chatId])

  if (isLoading && allMessages.length === 0) {
    return (
      <MessageScrollerItem
        messageId="messages-loading"
        className="mx-auto flex w-full max-w-3xl justify-center py-4"
      >
        <Spinner className="size-6 text-muted-foreground" />
      </MessageScrollerItem>
    )
  }

  if (isError && allMessages.length === 0) {
    return (
      <MessageScrollerItem
        messageId="messages-error"
        className="mx-auto flex w-full max-w-3xl justify-center py-4 text-sm text-muted-foreground"
      >
        Could not load messages.
      </MessageScrollerItem>
    )
  }

  if (!data && allMessages.length === 0) {
    return (
      <MessageScrollerItem
        messageId="messages-loading"
        className="mx-auto flex w-full max-w-3xl justify-center py-4"
      >
        <Spinner className="size-6 text-muted-foreground" />
      </MessageScrollerItem>
    )
  }

  const messages = [...allMessages].reverse()
  const hasOlderMessages = Boolean(data?.meta.hasNextPage) && !isError
  let lastSeenOwnMessageId: string | null = null

  for (const message of messages) {
    if (
      message.isMine &&
      message.readBy.some((receipt) => receipt.userId !== message.sender.id)
    ) {
      lastSeenOwnMessageId = message.id
    }
  }

  if (messages.length === 0) {
    return (
      <>
        <div className="flex w-full justify-center py-6 text-sm text-muted-foreground">
          No messages yet. Say hello!
        </div>
        {isTyping && <TypingIndicator />}
      </>
    )
  }

  return (
    <>
      {hasOlderMessages && (
        <MessageScrollerItem
          messageId="messages-history-sentinel"
          className="flex justify-center py-0"
        >
          <InfiniteScrollSentinel
            hasNextPage={hasOlderMessages}
            isFetching={isFetching}
            onLoadMore={() => setPage((current) => current + 1)}
          />
        </MessageScrollerItem>
      )}
      {messages.map((message) => (
        <ChatMessageRow
          key={message.id}
          message={message}
          isUnread={
            !message.isMine &&
            !message.readBy.some((receipt) => receipt.userId === currentUserId)
          }
          showReadReceipt={message.id === lastSeenOwnMessageId}
          onSeen={handleSeen}
        />
      ))}
      {isTyping && <TypingIndicator />}
    </>
  )
}
