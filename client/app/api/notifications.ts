import { baseApi } from "./base-api"
import { toPaginated } from "~/lib/api-helpers"
import type {
  ApiEnvelope,
  ApiNotification,
  ApiNotificationTab,
  Paginated,
} from "~/types"

export type NotificationsQuery = {
  tab?: ApiNotificationTab
  page?: number
  limit?: number
}

export const notificationsApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getNotifications: build.query<
      Paginated<ApiNotification>,
      NotificationsQuery | void
    >({
      query: params => ({ url: "/data/me/notifications", params: params ?? {} }),
      transformResponse: (response: ApiEnvelope<ApiNotification[]>) =>
        toPaginated(response),
      providesTags: [{ type: "Notification", id: "LIST" }],
    }),
    getUnreadNotificationCount: build.query<number, void>({
      query: () => "/data/me/notifications/unread-count",
      transformResponse: (
        response: ApiEnvelope<{ unreadCount: number }>
      ) => response.data.unreadCount,
      providesTags: [{ type: "Notification", id: "UNREAD" }],
    }),
    markNotificationRead: build.mutation<ApiNotification, string>({
      query: notificationId => ({
        url: `/data/me/notifications/${notificationId}/read`,
        method: "PATCH",
      }),
      transformResponse: (response: ApiEnvelope<ApiNotification>) =>
        response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: "Notification", id: "LIST" },
        { type: "Notification", id: "UNREAD" },
        { type: "Notification", id },
      ],
    }),
    markAllNotificationsRead: build.mutation<
      { updated: number },
      { tab?: ApiNotificationTab } | void
    >({
      query: arg => ({
        url: "/data/me/notifications/read-all",
        method: "POST",
        params: { tab: arg?.tab ?? "all" },
      }),
      transformResponse: (response: ApiEnvelope<{ updated: number }>) =>
        response.data,
      invalidatesTags: [
        { type: "Notification", id: "LIST" },
        { type: "Notification", id: "UNREAD" },
      ],
    }),
    deleteNotification: build.mutation<
      { id: string; deleted: boolean },
      string
    >({
      query: notificationId => ({
        url: `/data/me/notifications/${notificationId}`,
        method: "DELETE",
      }),
      transformResponse: (
        response: ApiEnvelope<{ id: string; deleted: boolean }>
      ) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: "Notification", id: "LIST" },
        { type: "Notification", id: "UNREAD" },
        { type: "Notification", id },
      ],
    }),
  }),
})

export const {
  useGetNotificationsQuery,
  useGetUnreadNotificationCountQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
  useDeleteNotificationMutation,
} = notificationsApi
