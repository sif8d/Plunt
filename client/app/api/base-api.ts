import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react"

import {
  clearCredentials,
  setAccessToken,
} from "~/features/auth/auth-slice"
import type { ApiEnvelope, ApiRefreshResult } from "~/types"
import type { RootState } from "~/store"
import { TAG_TYPES } from "./tag-types"

const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_BASE_URL ?? "/api/v1",
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken

    if (token) {
      headers.set("authorization", `Bearer ${token}`)
    }

    return headers
  },
})

const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions)

  const url = typeof args === "string" ? args : args.url
  const isAuthEndpoint = url.startsWith("/auth/")

  if (result.error?.status === 401 && !isAuthEndpoint) {
    const refreshToken = (api.getState() as RootState).auth.refreshToken

    if (refreshToken) {
      const refreshResult = await rawBaseQuery(
        {
          url: "/auth/refresh",
          method: "POST",
          body: { token: refreshToken },
        },
        api,
        extraOptions
      )

      const refreshed = (
        refreshResult.data as ApiEnvelope<ApiRefreshResult> | undefined
      )?.data

      if (refreshed?.accessToken && refreshed.status === "active") {
        api.dispatch(setAccessToken(refreshed.accessToken))
        result = await rawBaseQuery(args, api, extraOptions)
      } else {
        api.dispatch(clearCredentials())
      }
    } else {
      api.dispatch(clearCredentials())
    }
  }

  return result
}

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: TAG_TYPES,
  endpoints: () => ({}),
  refetchOnFocus: true,
  refetchOnReconnect: true,
})
