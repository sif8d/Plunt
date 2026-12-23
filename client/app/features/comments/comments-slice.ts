import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

import type { CommentsState, ID } from "~/types"

const initialState: CommentsState = {
  texts: {},
  deleted: {},
}

const commentsSlice = createSlice({
  name: "comments",
  initialState,
  reducers: {
    setCommentText(state, action: PayloadAction<{ id: ID; text: string }>) {
      state.texts[action.payload.id] = action.payload.text
    },
    deleteComment(state, action: PayloadAction<ID>) {
      state.deleted[action.payload] = true
    },
    restoreComment(state, action: PayloadAction<ID>) {
      delete state.deleted[action.payload]
    },
  },
})

export const { setCommentText, deleteComment, restoreComment } =
  commentsSlice.actions

export default commentsSlice.reducer
