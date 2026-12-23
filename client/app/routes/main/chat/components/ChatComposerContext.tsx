import { createContext, useContext, useMemo, useState } from "react"
import type { ReactNode } from "react"

import type { ChatComposerMode } from "~/types"

type ChatComposerContextValue = {
  composer: ChatComposerMode | null
  startReply: (message: string, messageId?: string, senderName?: string) => void
  startEdit: (message: string, messageId?: string) => void
  clearComposer: () => void
}

const ChatComposerContext = createContext<ChatComposerContextValue | null>(null)

export function ChatComposerProvider({ children }: { children: ReactNode }) {
  const [composer, setComposer] = useState<ChatComposerMode | null>(null)

  const value = useMemo<ChatComposerContextValue>(
    () => ({
      composer,
      startReply: (message, messageId, senderName) =>
        setComposer({ type: "reply", message, messageId, senderName }),
      startEdit: (message, messageId) =>
        setComposer({ type: "edit", message, messageId }),
      clearComposer: () => setComposer(null),
    }),
    [composer]
  )

  return (
    <ChatComposerContext.Provider value={value}>
      {children}
    </ChatComposerContext.Provider>
  )
}

export function useChatComposer() {
  const context = useContext(ChatComposerContext)

  if (!context) {
    throw new Error("useChatComposer must be used within ChatComposerProvider")
  }

  return context
}
