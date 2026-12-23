import type { RootState } from "~/store"

export const selectChat = (state: RootState) => state.chat

export const selectActiveChatId = (state: RootState) => state.chat.activeChatId

export const selectChatSearch = (state: RootState) => state.chat.search
