import { useEffect, useRef } from "react"
import { io, type Socket } from "socket.io-client"

import { baseApi } from "~/api/base-api"
import { useRefreshMutation } from "~/api/auth"
import {
  clearCredentials,
  setAccessToken,
} from "~/features/auth/auth-slice"
import {
  dispatchRealtimeEvent,
  registerRealtimeSocket,
} from "~/lib/realtime-client"
import { useAppDispatch, useAppSelector } from "~/store/hooks"

type UnreadCountPayload = {
  unreadCount: number
}

type ChatEventPayload = {
  chatId?: string
  chat?: { id?: string }
  message?: { chatId?: string }
  messageId?: string
}

export function NotificationSocket() {
  const dispatch = useAppDispatch()
  const { isAuthenticated, accessToken, refreshToken } = useAppSelector(
    state => state.auth
  )
  const [refresh] = useRefreshMutation()
  const refreshInFlight = useRef(false)

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      return
    }

    const socketUrl = import.meta.env.VITE_SOCKET_URL || undefined
    const socket: Socket = io(socketUrl, {
      auth: { token: accessToken },
      transports: ["websocket"],
      reconnection: true,
    })

    registerRealtimeSocket(socket)
    socket.onAny((event: string, payload: unknown) => {
      dispatchRealtimeEvent(event, payload)
    })

    const attemptRefresh = async () => {
      if (!refreshToken || refreshInFlight.current) {
        return
      }

      refreshInFlight.current = true

      try {
        const result = await refresh({ token: refreshToken }).unwrap()
        if (result.accessToken && result.status === "active") {
          dispatch(setAccessToken(result.accessToken))
        } else {
          dispatch(clearCredentials())
        }
      } catch {
        dispatch(clearCredentials())
      } finally {
        refreshInFlight.current = false
      }
    }

    const invalidateNotificationList = () => {
      dispatch(
        baseApi.util.invalidateTags([
          { type: "Notification", id: "LIST" },
        ])
      )
    }

    const invalidateUnreadCount = () => {
      dispatch(
        baseApi.util.invalidateTags([
          { type: "Notification", id: "UNREAD" },
        ])
      )
    }

    const invalidateChatData = (chatId?: string) => {
      dispatch(
        baseApi.util.invalidateTags([
          { type: "Chat", id: "LIST" },
          { type: "Chat", id: "UNREAD" },
          ...(chatId
            ? [
                { type: "Message" as const, id: `chat:${chatId}` },
                { type: "Chat" as const, id: chatId },
              ]
            : [{ type: "Message" as const, id: "LIST" }]),
        ])
      )
    }

    socket.on("notification:new", () => {
      invalidateNotificationList()
    })
    socket.on("notification:read", () => {
      invalidateNotificationList()
    })
    socket.on("notification:read-all", () => {
      invalidateNotificationList()
    })
    socket.on("notification:deleted", () => {
      invalidateNotificationList()
    })
    socket.on("notifications:changed", () => {
      invalidateNotificationList()
    })
    socket.on(
      "notification:unread-count",
      (_payload: UnreadCountPayload) => {
        invalidateUnreadCount()
      }
    )

    socket.on("chat:new", (payload: ChatEventPayload) => {
      invalidateChatData(payload?.chat?.id)
    })
    socket.on("chat:updated", (payload: ChatEventPayload) => {
      invalidateChatData(payload?.chat?.id)
    })
    socket.on("chat:deleted", (payload: ChatEventPayload) => {
      invalidateChatData(payload?.chatId)
    })
    socket.on("chat:read", (payload: ChatEventPayload) => {
      invalidateChatData(payload?.chatId)
    })
    socket.on("message:new", (payload: ChatEventPayload) => {
      invalidateChatData(payload?.message?.chatId)
    })
    socket.on("message:updated", (payload: ChatEventPayload) => {
      invalidateChatData(payload?.message?.chatId)
    })
    socket.on("message:deleted", (payload: ChatEventPayload) => {
      invalidateChatData(payload?.chatId)
    })

    socket.on("connect_error", error => {
      if (
        typeof error?.message === "string" &&
        error.message.toLowerCase().includes("unauthorized")
      ) {
        void attemptRefresh()
      }
    })
    socket.on("disconnect", reason => {
      if (reason === "io server disconnect") {
        void attemptRefresh()
      }
    })

    return () => {
      registerRealtimeSocket(null)
      socket.removeAllListeners()
      socket.disconnect()
    }
  }, [accessToken, dispatch, isAuthenticated, refresh, refreshToken])

  return null
}
