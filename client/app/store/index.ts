import { configureStore } from "@reduxjs/toolkit"
import { setupListeners } from "@reduxjs/toolkit/query"

import { baseApi } from "~/api/base-api"
import authReducer from "~/features/auth/auth-slice"
import { saveAuth } from "~/lib/auth-storage"
import chatReducer from "~/features/chat/chat-slice"
import commentsReducer from "~/features/comments/comments-slice"
import dialogsReducer from "~/features/dialogs/dialog-slice"
import postsReducer from "~/features/posts/posts-slice"
import selectionReducer from "~/features/selection/selection-slice"
import settingsReducer from "~/features/settings/settings-slice"
import uiReducer from "~/features/ui/ui-slice"
import { listenerMiddleware } from "./listener-middleware"

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    auth: authReducer,
    ui: uiReducer,
    dialogs: dialogsReducer,
    settings: settingsReducer,
    chat: chatReducer,
    posts: postsReducer,
    selection: selectionReducer,
    comments: commentsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      baseApi.middleware,
      listenerMiddleware.middleware
    ),
})

setupListeners(store.dispatch)

let previousAuth = store.getState().auth

store.subscribe(() => {
  const currentAuth = store.getState().auth

  if (currentAuth === previousAuth) {
    return
  }

  previousAuth = currentAuth
  saveAuth({
    user: currentAuth.user,
    accessToken: currentAuth.accessToken,
    refreshToken: currentAuth.refreshToken,
  })
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export type AppStore = typeof store
