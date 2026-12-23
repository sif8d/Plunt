import { baseApi } from "./base-api"
import { toPaginated } from "~/lib/api-helpers"
import type {
  ApiEnvelope,
  ApiPost,
  ApiTag,
  ApiTagSearchResult,
  Paginated,
} from "~/types"

export type TagOrder = "name" | "newest" | "popular"

export type TagsQuery = {
  page?: number
  limit?: number
  q?: string
  order?: TagOrder
}

export type TagPostsQuery = {
  page?: number
  limit?: number
  order?: "newest" | "oldest" | "most_liked" | "most_disliked" | "popular"
}

export type ReportTagBody = {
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

export const tagsApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getTags: build.query<Paginated<ApiTag>, TagsQuery | void>({
      query: params => ({ url: "/data/tags", params: params ?? {} }),
      transformResponse: (response: ApiEnvelope<ApiTag[]>) =>
        toPaginated(response),
      providesTags: [{ type: "Tag", id: "LIST" }],
    }),
    getTag: build.query<ApiTag, string>({
      query: name => `/data/tags/${encodeURIComponent(name)}`,
      transformResponse: (response: ApiEnvelope<ApiTag>) => response.data,
      providesTags: (_result, _error, name) => [
        { type: "Tag", id: name },
        { type: "Tag", id: "LIST" },
      ],
    }),
    getTagPosts: build.query<
      Paginated<ApiPost>,
      { name: string } & TagPostsQuery
    >({
      query: ({ name, ...params }) => ({
        url: `/data/tags/${encodeURIComponent(name)}/posts`,
        params,
      }),
      transformResponse: (response: ApiEnvelope<ApiPost[]>) =>
        toPaginated(response),
      providesTags: [{ type: "Post", id: "LIST" }],
    }),
    searchTags: build.query<
      Paginated<ApiTagSearchResult>,
      { q: string; page?: number; limit?: number }
    >({
      query: params => ({ url: "/data/tags/search", params }),
      transformResponse: (response: ApiEnvelope<ApiTagSearchResult[]>) =>
        toPaginated(response),
      providesTags: [{ type: "Tag", id: "LIST" }],
    }),
    reportTag: build.mutation<
      { id: string; tag: string; reason: string; createdAt: string },
      { name: string; body: ReportTagBody }
    >({
      query: ({ name, body }) => ({
        url: `/data/tags/${encodeURIComponent(name)}/report`,
        method: "POST",
        body,
      }),
      transformResponse: (
        response: ApiEnvelope<{
          id: string
          tag: string
          reason: string
          createdAt: string
        }>
      ) => response.data,
    }),
  }),
})

export const {
  useGetTagsQuery,
  useGetTagQuery,
  useGetTagPostsQuery,
  useSearchTagsQuery,
  useReportTagMutation,
} = tagsApi
