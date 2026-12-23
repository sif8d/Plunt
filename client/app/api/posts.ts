import { baseApi } from "./base-api"
import { toPaginated } from "~/lib/api-helpers"
import type {
  ApiEnvelope,
  ApiPost,
  ApiPostSearchResult,
  ApiReactionState,
  Paginated,
} from "~/types"

export type PostOrder =
  | "newest"
  | "oldest"
  | "most_liked"
  | "most_disliked"
  | "popular"

export type FeedQuery = {
  page?: number
  limit?: number
  order?: PostOrder
}

export type CreatePostBody = {
  title: string
  body?: string
  media?: string[]
  tags?: string[]
  visibility?: "public" | "followers" | "private"
  commentsEnabled?: boolean
  savingEnabled?: boolean
}

export type UpdatePostBody = Partial<CreatePostBody>

export type ReportPostBody = {
  reason:
    | "spam"
    | "harassment"
    | "hate-speech"
    | "scam"
    | "inappropriate-content"
    | "impersonation"
    | "other"
}

export const postsApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getFeed: build.query<Paginated<ApiPost>, FeedQuery | void>({
      query: params => ({ url: "/data/posts", params: params ?? {} }),
      transformResponse: (response: ApiEnvelope<ApiPost[]>) =>
        toPaginated(response),
      providesTags: [{ type: "Post", id: "LIST" }],
    }),
    getMyPosts: build.query<
      Paginated<ApiPost>,
      { page?: number; limit?: number } | void
    >({
      query: params => ({ url: "/data/me/posts", params: params ?? {} }),
      transformResponse: (response: ApiEnvelope<ApiPost[]>) =>
        toPaginated(response),
      providesTags: [{ type: "Post", id: "LIST" }],
    }),
    getUserPosts: build.query<
      Paginated<ApiPost>,
      {
        username: string
        page?: number
        limit?: number
      }
    >({
      query: ({ username, ...params }) => ({
        url: `/data/users/${encodeURIComponent(username)}/posts`,
        params,
      }),
      transformResponse: (response: ApiEnvelope<ApiPost[]>) =>
        toPaginated(response),
      providesTags: [{ type: "Post", id: "LIST" }],
    }),
    getPost: build.query<ApiPost, string>({
      query: postId => `/data/posts/${postId}`,
      transformResponse: (response: ApiEnvelope<ApiPost>) => response.data,
      providesTags: (_result, _error, postId) => [
        { type: "Post", id: postId },
        { type: "Post", id: "LIST" },
      ],
    }),
    markPostViewed: build.mutation<{ id: string; views: number }, string>({
      query: postId => ({
        url: `/data/posts/${postId}/view`,
        method: "POST",
      }),
      transformResponse: (
        response: ApiEnvelope<{ id: string; views: number }>
      ) => response.data,
    }),
    searchPosts: build.query<
      Paginated<ApiPostSearchResult>,
      { q: string; page?: number; limit?: number }
    >({
      query: params => ({ url: "/data/posts/search", params }),
      transformResponse: (response: ApiEnvelope<ApiPostSearchResult[]>) =>
        toPaginated(response),
      providesTags: [{ type: "Post", id: "LIST" }],
    }),
    createPost: build.mutation<ApiPost, CreatePostBody>({
      query: body => ({ url: "/data/posts", method: "POST", body }),
      transformResponse: (response: ApiEnvelope<ApiPost>) => response.data,
      invalidatesTags: [
        { type: "Post", id: "LIST" },
        { type: "Profile", id: "LIST" },
        { type: "Tag", id: "LIST" },
      ],
    }),
    updatePost: build.mutation<
      ApiPost,
      { postId: string; body: UpdatePostBody }
    >({
      query: ({ postId, body }) => ({
        url: `/data/posts/${postId}`,
        method: "PATCH",
        body,
      }),
      transformResponse: (response: ApiEnvelope<ApiPost>) => response.data,
      invalidatesTags: (_result, _error, arg) => [
        { type: "Post", id: arg.postId },
        { type: "Post", id: "LIST" },
        { type: "Tag", id: "LIST" },
      ],
    }),
    deletePost: build.mutation<{ message: string }, string>({
      query: postId => ({ url: `/data/posts/${postId}`, method: "DELETE" }),
      invalidatesTags: (_result, _error, postId) => [
        { type: "Post", id: postId },
        { type: "Post", id: "LIST" },
        { type: "Profile", id: "LIST" },
        { type: "Tag", id: "LIST" },
      ],
    }),
    reportPost: build.mutation<
      { id: string; post: string; reason: string; createdAt: string },
      { postId: string; body: ReportPostBody }
    >({
      query: ({ postId, body }) => ({
        url: `/data/posts/${postId}/report`,
        method: "POST",
        body,
      }),
      transformResponse: (
        response: ApiEnvelope<{
          id: string
          post: string
          reason: string
          createdAt: string
        }>
      ) => response.data,
    }),
    likePost: build.mutation<ApiReactionState, string>({
      query: postId => ({ url: `/data/posts/${postId}/like`, method: "POST" }),
      transformResponse: (response: ApiEnvelope<ApiReactionState>) =>
        response.data,
      invalidatesTags: (_result, _error, postId) => [
        { type: "Post", id: postId },
        { type: "Post", id: "LIST" },
      ],
    }),
    unlikePost: build.mutation<ApiReactionState, string>({
      query: postId => ({ url: `/data/posts/${postId}/like`, method: "DELETE" }),
      transformResponse: (response: ApiEnvelope<ApiReactionState>) =>
        response.data,
      invalidatesTags: (_result, _error, postId) => [
        { type: "Post", id: postId },
        { type: "Post", id: "LIST" },
      ],
    }),
    dislikePost: build.mutation<ApiReactionState, string>({
      query: postId => ({ url: `/data/posts/${postId}/dislike`, method: "POST" }),
      transformResponse: (response: ApiEnvelope<ApiReactionState>) =>
        response.data,
      invalidatesTags: (_result, _error, postId) => [
        { type: "Post", id: postId },
        { type: "Post", id: "LIST" },
      ],
    }),
    undislikePost: build.mutation<ApiReactionState, string>({
      query: postId => ({
        url: `/data/posts/${postId}/dislike`,
        method: "DELETE",
      }),
      transformResponse: (response: ApiEnvelope<ApiReactionState>) =>
        response.data,
      invalidatesTags: (_result, _error, postId) => [
        { type: "Post", id: postId },
        { type: "Post", id: "LIST" },
      ],
    }),
    savePost: build.mutation<ApiReactionState, string>({
      query: postId => ({ url: `/data/posts/${postId}/save`, method: "POST" }),
      transformResponse: (response: ApiEnvelope<ApiReactionState>) =>
        response.data,
      invalidatesTags: (_result, _error, postId) => [
        { type: "Post", id: postId },
        { type: "Post", id: "LIST" },
      ],
    }),
    unsavePost: build.mutation<ApiReactionState, string>({
      query: postId => ({ url: `/data/posts/${postId}/save`, method: "DELETE" }),
      transformResponse: (response: ApiEnvelope<ApiReactionState>) =>
        response.data,
      invalidatesTags: (_result, _error, postId) => [
        { type: "Post", id: postId },
        { type: "Post", id: "LIST" },
      ],
    }),
  }),
})

export const {
  useGetFeedQuery,
  useGetMyPostsQuery,
  useGetUserPostsQuery,
  useGetPostQuery,
  useMarkPostViewedMutation,
  useSearchPostsQuery,
  useCreatePostMutation,
  useUpdatePostMutation,
  useDeletePostMutation,
  useReportPostMutation,
  useLikePostMutation,
  useUnlikePostMutation,
  useDislikePostMutation,
  useUndislikePostMutation,
  useSavePostMutation,
  useUnsavePostMutation,
} = postsApi
