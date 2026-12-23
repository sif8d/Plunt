import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

import { loadAuth } from "~/lib/auth-storage"
import type {
  AuthState,
  RequestStatus,
  SerializedError,
  UserSummary,
} from "~/types"

const storedAuth = loadAuth()

const initialState: AuthState = {
  user: storedAuth?.user ?? null,
  accessToken: storedAuth?.accessToken ?? null,
  refreshToken: storedAuth?.refreshToken ?? null,
  isAuthenticated: Boolean(storedAuth?.user && storedAuth.accessToken),
  status: "idle",
  error: null,
}

type CredentialsPayload = {
  user: UserSummary
  accessToken: string
  refreshToken?: string | null
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<CredentialsPayload>) {
      state.user = action.payload.user
      state.accessToken = action.payload.accessToken
      state.refreshToken =
        action.payload.refreshToken ?? state.refreshToken ?? null
      state.isAuthenticated = true
      state.status = "fulfilled"
      state.error = null
    },
    setAccessToken(state, action: PayloadAction<string>) {
      state.accessToken = action.payload
      state.isAuthenticated = Boolean(state.user)
    },
    updateUser(state, action: PayloadAction<Partial<UserSummary>>) {
      if (!state.user) {
        return
      }

      state.user = { ...state.user, ...action.payload }
    },
    setAuthStatus(state, action: PayloadAction<RequestStatus>) {
      state.status = action.payload
    },
    setAuthError(state, action: PayloadAction<SerializedError | null>) {
      state.error = action.payload
      state.status = action.payload ? "rejected" : state.status
    },
    clearCredentials(state) {
      state.user = null
      state.accessToken = null
      state.refreshToken = null
      state.isAuthenticated = false
      state.status = "idle"
      state.error = null
    },
  },
})

export const {
  setCredentials,
  setAccessToken,
  updateUser,
  setAuthStatus,
  setAuthError,
  clearCredentials,
} = authSlice.actions

export default authSlice.reducer
