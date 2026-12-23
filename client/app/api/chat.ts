import { baseApi } from "./base-api"
import { toPaginated } from "~/lib/api-helpers"
import type {
  ApiChat,
  ApiChatMessage,
  ApiChatReport,
  ApiEnvelope,
  Paginated,
} from "~/types"

export type ChatMessagesQuery = {
  chatId: string
  page?: number
  limit?: number
  order?: "newest" | "oldest"
}

export type SendMessageBody = {
  body: string
  attachments?: string[]
  replyTo?: string
}

export type ReportChatBody = {
  reason:
    | "spam"
    | "harassment"
    | "hate-speech"
    | "scam"
    | "inappropriate-content"
    | "impersonation"
    | "other"
  description?: string
}

export const chatApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getChats: build.query<
      Paginated<ApiChat>,
      { page?: number; limit?: number } | void
    >({
      query: params => ({ url: "/data/me/chats", params: params ?? {} }),
      transformResponse: (response: ApiEnvelope<ApiChat[]>) =>
        toPaginated(response),
      providesTags: [{ type: "Chat", id: "LIST" }],
    }),
    getChatUnreadCount: build.query<number, void>({
      query: () => "/data/me/chats/unread-count",
      transformResponse: (response: ApiEnvelope<{ unreadCount: number }>) =>
        response.data.unreadCount,
      providesTags: [{ type: "Chat", id: "UNREAD" }],
    }),
    getChat: build.query<ApiChat, string>({
      query: chatId => `/data/chats/${chatId}`,
      transformResponse: (response: ApiEnvelope<ApiChat>) => response.data,
      providesTags: (_result, _error, chatId) => [
        { type: "Chat", id: chatId },
        { type: "Chat", id: "LIST" },
      ],
    }),
    createDirectChat: build.mutation<ApiChat, string>({
      query: userId => ({
        url: "/data/chats/direct",
        method: "POST",
        body: { userId },
      }),
      transformResponse: (response: ApiEnvelope<ApiChat>) => response.data,
      invalidatesTags: [
        { type: "Chat", id: "LIST" },
        { type: "Chat", id: "UNREAD" },
      ],
    }),
    deleteChat: build.mutation<{ deleted: boolean; id: string }, string>({
      query: chatId => ({
        url: `/data/chats/${chatId}`,
        method: "DELETE",
      }),
      transformResponse: (
        response: ApiEnvelope<{ deleted: boolean; id: string }>
      ) => response.data,
      invalidatesTags: (_result, _error, chatId) => [
        { type: "Chat", id: "LIST" },
        { type: "Chat", id: chatId },
        { type: "Chat", id: "UNREAD" },
        { type: "Message", id: `chat:${chatId}` },
      ],
    }),
    getChatMessages: build.query<Paginated<ApiChatMessage>, ChatMessagesQuery>({
      query: ({ chatId, page, limit, order }) => ({
        url: `/data/chats/${chatId}/messages`,
        params: { page, limit, order },
      }),
      transformResponse: (response: ApiEnvelope<ApiChatMessage[]>) =>
        toPaginated(response),
      providesTags: (_result, _error, arg) => [
        { type: "Message", id: `chat:${arg.chatId}` },
        { type: "Message", id: "LIST" },
      ],
    }),
    sendMessage: build.mutation<
      ApiChatMessage,
      { chatId: string; body: SendMessageBody }
    >({
      query: ({ chatId, body }) => ({
        url: `/data/chats/${chatId}/messages`,
        method: "POST",
        body,
      }),
      transformResponse: (response: ApiEnvelope<ApiChatMessage>) =>
        response.data,
      invalidatesTags: (_result, _error, arg) => [
        { type: "Chat", id: "LIST" },
        { type: "Chat", id: "UNREAD" },
        { type: "Message", id: `chat:${arg.chatId}` },
        { type: "Message", id: "LIST" },
      ],
    }),
    updateMessage: build.mutation<
      ApiChatMessage,
      { messageId: string; chatId: string; body: { body: string } }
    >({
      query: ({ messageId, body }) => ({
        url: `/data/messages/${messageId}`,
        method: "PATCH",
        body,
      }),
      transformResponse: (response: ApiEnvelope<ApiChatMessage>) =>
        response.data,
      invalidatesTags: (_result, _error, arg) => [
        { type: "Chat", id: "LIST" },
        { type: "Message", id: `chat:${arg.chatId}` },
        { type: "Message", id: "LIST" },
      ],
    }),
    deleteMessage: build.mutation<
      { deleted: boolean; id: string; chatId: string },
      { messageId: string; chatId?: string }
    >({
      query: ({ messageId }) => ({
        url: `/data/messages/${messageId}`,
        method: "DELETE",
      }),
      transformResponse: (
        response: ApiEnvelope<{ deleted: boolean; id: string; chatId: string }>
      ) => response.data,
      invalidatesTags: (_result, _error, arg) => [
        { type: "Chat", id: "LIST" },
        { type: "Chat", id: "UNREAD" },
        ...(arg.chatId
          ? [{ type: "Message" as const, id: `chat:${arg.chatId}` }]
          : []),
        { type: "Message", id: "LIST" },
      ],
    }),
    markChatRead: build.mutation<
      { chatId: string; readAt: string },
      { chatId: string; messageIds?: string[] }
    >({
      query: ({ chatId, messageIds }) => ({
        url: `/data/chats/${chatId}/read`,
        method: "POST",
        body: messageIds?.length ? { messageIds } : {},
      }),
      transformResponse: (
        response: ApiEnvelope<{ chatId: string; readAt: string }>
      ) => response.data,
      invalidatesTags: (_result, _error, arg) => [
        { type: "Chat", id: "LIST" },
        { type: "Chat", id: arg.chatId },
        { type: "Chat", id: "UNREAD" },
        { type: "Message", id: `chat:${arg.chatId}` },
        { type: "Message", id: "LIST" },
      ],
    }),
    reportChat: build.mutation<
      ApiChatReport,
      { chatId: string; body: ReportChatBody }
    >({
      query: ({ chatId, body }) => ({
        url: `/data/chats/${chatId}/report`,
        method: "POST",
        body,
      }),
      transformResponse: (response: ApiEnvelope<ApiChatReport>) =>
        response.data,
    }),
  }),
})

export const {
  useGetChatsQuery,
  useGetChatUnreadCountQuery,
  useGetChatQuery,
  useCreateDirectChatMutation,
  useDeleteChatMutation,
  useGetChatMessagesQuery,
  useSendMessageMutation,
  useUpdateMessageMutation,
  useDeleteMessageMutation,
  useMarkChatReadMutation,
  useReportChatMutation,
} = chatApi
