import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

import type { PostOrder, PostSort, PostsState } from "~/types"

const initialState: PostsState = {
  sort: "newest",
  order: "newest",
}

const postsSlice = createSlice({
  name: "posts",
  initialState,
  reducers: {
    setPostSort(state, action: PayloadAction<PostSort>) {
      state.sort = action.payload
    },
    setPostOrder(state, action: PayloadAction<PostOrder>) {
      state.order = action.payload
    },
    resetPostFilters() {
      return initialState
    },
  },
})

export const { setPostSort, setPostOrder, resetPostFilters } =
  postsSlice.actions

export default postsSlice.reducer
