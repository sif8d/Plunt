import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

import type { ID, SelectionKind, SelectionState } from "~/types"

const initialState: SelectionState = {
  selected: {
    chat: null,
    post: null,
    comment: null,
    message: null,
    user: null,
    file: null,
    hashtag: null,
    session: null,
  },
  commentText: null,
}

type SelectPayload = {
  type: SelectionKind
  id: ID | null
}

const selectionSlice = createSlice({
  name: "selection",
  initialState,
  reducers: {
    setSelectedId(state, action: PayloadAction<SelectPayload>) {
      state.selected[action.payload.type] = action.payload.id
    },
    clearSelectedId(state, action: PayloadAction<SelectionKind>) {
      state.selected[action.payload] = null
    },
    selectComment(
      state,
      action: PayloadAction<{ id: ID; text: string | null }>
    ) {
      state.selected.comment = action.payload.id
      state.commentText = action.payload.text
    },
    clearSelection(state) {
      state.selected = initialState.selected
      state.commentText = null
    },
  },
})

export const { setSelectedId, clearSelectedId, selectComment, clearSelection } =
  selectionSlice.actions

export default selectionSlice.reducer
