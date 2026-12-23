import type { RootState } from "~/store"
import type { SelectionKind } from "~/types"

export const selectSelection = (state: RootState) => state.selection

export const selectSelectedId = (state: RootState, type: SelectionKind) =>
  state.selection.selected[type]

export const selectSelectedCommentId = (state: RootState) =>
  state.selection.selected.comment

export const selectSelectedCommentText = (state: RootState) =>
  state.selection.commentText
