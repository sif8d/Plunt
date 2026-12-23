import type { RootState } from "~/store"

export const selectPosts = (state: RootState) => state.posts

export const selectPostSort = (state: RootState) => state.posts.sort

export const selectPostOrder = (state: RootState) => state.posts.order
