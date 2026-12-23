import { useEffect, useRef, useState } from "react"

import { Card, CardContent, CardFooter } from "~/components/ui/card"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "~/components/ui/message-scroller"
import { Separator } from "~/components/ui/separator"
import { emitRealtime, subscribeRealtime } from "~/lib/realtime-client"
import { useAppSelector } from "~/store/hooks"
import type { ActiveChat } from "~/types"
import { ChatComposerProvider } from "./ChatComposerContext"
import ChatFooter from "./ChatFooter"
import ChatHeader from "./ChatHeader"
import MessagesArea from "./MessagesArea"

type ChatConversationProps = {
  chat: ActiveChat
  onBack?: () => void
}

type PresenceSnapshot = { userIds?: string[] }
type PresenceUpdate = { userId: string; online: boolean }
type TypingEvent = { chatId: string; userId: string; isTyping: boolean }

export default function ChatConversation({
  chat,
  onBack,
}: ChatConversationProps) {
  const currentUserId = useAppSelector(state => state.auth.user?.id)

  const [onlineIds, setOnlineIds] = useState<Set<string>>(new Set())
  const [isTyping, setIsTyping] = useState(false)
  const typingTimer = useRef<number | null>(null)

  useEffect(() => {
    const unsubscribeSnapshot = subscribeRealtime(
      "presence:snapshot",
      (payload: PresenceSnapshot) => {
        setOnlineIds(new Set(payload?.userIds ?? []))
      }
    )
    const unsubscribePresence = subscribeRealtime(
      "presence:update",
      (payload: PresenceUpdate) => {
        if (!payload?.userId) return
        setOnlineIds(current => {
          const next = new Set(current)
          if (payload.online) next.add(payload.userId)
          else next.delete(payload.userId)
          return next
        })
      }
    )
    const unsubscribeTyping = subscribeRealtime(
      "chat:typing",
      (payload: TypingEvent) => {
        if (!payload || payload.chatId !== chat.id) return
        if (payload.userId === currentUserId) return

        setIsTyping(Boolean(payload.isTyping))

        if (typingTimer.current) {
          window.clearTimeout(typingTimer.current)
        }

        if (payload.isTyping) {
          typingTimer.current = window.setTimeout(() => {
            setIsTyping(false)
          }, 3000)
        }
      }
    )

    emitRealtime("presence:request")

    return () => {
      unsubscribeSnapshot()
      unsubscribePresence()
      unsubscribeTyping()
      if (typingTimer.current) {
        window.clearTimeout(typingTimer.current)
      }
      emitRealtime("chat:typing", { chatId: chat.id, isTyping: false })
    }
  }, [chat.id, currentUserId])

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1 gap-2">
      <Card className="h-full min-h-0 w-full min-w-0 flex-1 gap-0 overflow-hidden rounded-2xl py-0">
        <ChatHeader
          chat={chat}
          onBack={onBack}
          isOnline={Boolean(
            chat.otherUserId && onlineIds.has(chat.otherUserId)
          )}
        />
        <Separator />

        <ChatComposerProvider>
          <CardContent className="relative min-h-0 min-w-0 flex-1 overflow-hidden p-0">
            <MessageScrollerProvider autoScroll defaultScrollPosition="end">
              <MessageScroller>
                <MessageScrollerViewport>
                  <MessageScrollerContent className="gap-6 px-3 py-4 sm:px-6 sm:py-6">
                    <MessagesArea chatId={chat.id} isTyping={isTyping} />
                  </MessageScrollerContent>
                </MessageScrollerViewport>
                <MessageScrollerButton />
              </MessageScroller>
            </MessageScrollerProvider>
          </CardContent>

          <CardFooter className="min-w-0 shrink-0 p-0">
            <ChatFooter chatId={chat.id} />
          </CardFooter>
        </ChatComposerProvider>
      </Card>
    </div>
  )
}
