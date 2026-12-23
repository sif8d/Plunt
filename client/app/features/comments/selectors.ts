import type { RootState } from "~/store"
import type { ID } from "~/types"

export const selectComments = (state: RootState) => state.comments

export const selectCommentText = (state: RootState, id: ID) =>
  state.comments.texts[id]

export const selectCommentDeleted = (state: RootState, id: ID) =>
  Boolean(state.comments.deleted[id])
