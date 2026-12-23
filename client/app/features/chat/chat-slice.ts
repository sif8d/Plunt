import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

import type { ChatState, ID } from "~/types"

const initialState: ChatState = {
  activeChatId: null,
  search: "",
}

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setActiveChatId(state, action: PayloadAction<ID | null>) {
      state.activeChatId = action.payload
    },
    clearActiveChat(state) {
      state.activeChatId = null
    },
    setChatSearch(state, action: PayloadAction<string>) {
      state.search = action.payload
    },
  },
})

export const { setActiveChatId, clearActiveChat, setChatSearch } =
  chatSlice.actions

export default chatSlice.reducer
