import { baseApi } from "./base-api"
import { toPaginated } from "~/lib/api-helpers"
import type { ApiComment, ApiEnvelope, Paginated } from "~/types"

export type CommentsQuery = {
  page?: number
  limit?: number
  order?: "newest" | "oldest"
}

export type CreateCommentBody = {
  body: string
  parentId?: string
}

export type ApiCommentReactionState = {
  likes: number
  dislikes: number
  likedByMe: boolean
  dislikedByMe: boolean
}

export const commentsApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getPostComments: build.query<
      Paginated<ApiComment>,
      { postId: string } & CommentsQuery
    >({
      query: ({ postId, ...params }) => ({
        url: `/data/posts/${postId}/comments`,
        params,
      }),
      transformResponse: (response: ApiEnvelope<ApiComment[]>) =>
        toPaginated(response),
      providesTags: (_result, _error, arg) => [
        { type: "Comment", id: `post:${arg.postId}` },
        { type: "Comment", id: "LIST" },
      ],
    }),
    getCommentReplies: build.query<
      Paginated<ApiComment>,
      { commentId: string } & CommentsQuery
    >({
      query: ({ commentId, ...params }) => ({
        url: `/data/comments/${commentId}/replies`,
        params,
      }),
      transformResponse: (response: ApiEnvelope<ApiComment[]>) =>
        toPaginated(response),
      providesTags: (_result, _error, arg) => [
        { type: "Comment", id: `replies:${arg.commentId}` },
        { type: "Comment", id: "LIST" },
      ],
    }),
    createComment: build.mutation<
      ApiComment,
      { postId: string; body: CreateCommentBody }
    >({
      query: ({ postId, body }) => ({
        url: `/data/posts/${postId}/comments`,
        method: "POST",
        body,
      }),
      transformResponse: (response: ApiEnvelope<ApiComment>) =>
        response.data,
      invalidatesTags: (_result, _error, arg) => [
        { type: "Comment", id: `post:${arg.postId}` },
        ...(arg.body.parentId
          ? [{ type: "Comment" as const, id: `replies:${arg.body.parentId}` }]
          : []),
        { type: "Comment", id: "LIST" },
        { type: "Post", id: arg.postId },
        { type: "Post", id: "LIST" },
      ],
    }),
    updateComment: build.mutation<
      ApiComment,
      { commentId: string; body: { body: string } }
    >({
      query: ({ commentId, body }) => ({
        url: `/data/comments/${commentId}`,
        method: "PATCH",
        body,
      }),
      transformResponse: (response: ApiEnvelope<ApiComment>) =>
        response.data,
      invalidatesTags: [{ type: "Comment", id: "LIST" }],
    }),
    deleteComment: build.mutation<{ deleted: number }, string>({
      query: commentId => ({
        url: `/data/comments/${commentId}`,
        method: "DELETE",
      }),
      transformResponse: (response: ApiEnvelope<{ deleted: number }>) =>
        response.data,
      invalidatesTags: [
        { type: "Comment", id: "LIST" },
        { type: "Post", id: "LIST" },
      ],
    }),
    likeComment: build.mutation<ApiCommentReactionState, string>({
      query: commentId => ({
        url: `/data/comments/${commentId}/like`,
        method: "POST",
      }),
      transformResponse: (response: ApiEnvelope<ApiCommentReactionState>) =>
        response.data,
      invalidatesTags: [{ type: "Comment", id: "LIST" }],
    }),
    unlikeComment: build.mutation<ApiCommentReactionState, string>({
      query: commentId => ({
        url: `/data/comments/${commentId}/like`,
        method: "DELETE",
      }),
      transformResponse: (response: ApiEnvelope<ApiCommentReactionState>) =>
        response.data,
      invalidatesTags: [{ type: "Comment", id: "LIST" }],
    }),
    dislikeComment: build.mutation<ApiCommentReactionState, string>({
      query: commentId => ({
        url: `/data/comments/${commentId}/dislike`,
        method: "POST",
      }),
      transformResponse: (response: ApiEnvelope<ApiCommentReactionState>) =>
        response.data,
      invalidatesTags: [{ type: "Comment", id: "LIST" }],
    }),
    undislikeComment: build.mutation<ApiCommentReactionState, string>({
      query: commentId => ({
        url: `/data/comments/${commentId}/dislike`,
        method: "DELETE",
      }),
      transformResponse: (response: ApiEnvelope<ApiCommentReactionState>) =>
        response.data,
      invalidatesTags: [{ type: "Comment", id: "LIST" }],
    }),
  }),
})

export const {
  useGetPostCommentsQuery,
  useGetCommentRepliesQuery,
  useCreateCommentMutation,
  useUpdateCommentMutation,
  useDeleteCommentMutation,
  useLikeCommentMutation,
  useUnlikeCommentMutation,
  useDislikeCommentMutation,
  useUndislikeCommentMutation,
} = commentsApi
