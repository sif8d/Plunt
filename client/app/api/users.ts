import { toPaginated } from "~/lib/api-helpers"
import type {
  ApiEnvelope,
  ApiFollowRequestUser,
  ApiOwnProfile,
  ApiOwnSettings,
  ApiPost,
  ApiPublicProfile,
  ApiRelationUser,
  ApiSettingsSection,
  ApiUserProfile,
  ApiUserSearchResult,
  Paginated,
  PaginationMeta,
  ProfilePostOrder,
} from "~/types"
import { baseApi } from "./base-api"

export type PaginationQuery = {
  page?: number
  limit?: number
}

export type ProfileQuery = PaginationQuery & {
  order?: ProfilePostOrder
}

export type SearchUsersQuery = PaginationQuery & { q?: string }

export type UpdateProfileBody = {
  name?: string
  username?: string
  avatar?: string
  bio?: string
  country?: string
}

export type UserRelation = "muted" | "blocked" | "followers" | "following"
export type RelationMutation = "following" | "blocked" | "muted"

type ProfileResponse = {
  message: string
  data: ApiOwnProfile
  meta: PaginationMeta
}

type SettingsResponse<K extends ApiSettingsSection> = {
  message: string
  data: ApiOwnSettings[K]
}

type MessageResponse = { message: string }

export const usersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getMe: build.query<ApiUserProfile, void>({
      query: () => "/data/me",
      transformResponse: (response: ApiEnvelope<ApiUserProfile>) =>
        response.data,
      providesTags: ["User"],
    }),
    logout: build.mutation<MessageResponse, { sessionId?: string }>({
      query: (body) => ({
        url: "/data/me/logout",
        method: "POST",
        body,
      }),
    }),
    removeSession: build.mutation<
      { message: string; data: unknown[]; loggedOut: boolean },
      string
    >({
      query: (sessionId) => ({
        url: `/data/me/sessions/${sessionId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Profile", "Settings", "User"],
    }),
    getProfile: build.query<
      { profile: ApiOwnProfile; meta: PaginationMeta },
      ProfileQuery
    >({
      query: (params) => ({ url: "/data/me/profile", params }),
      transformResponse: (response: ProfileResponse) => ({
        profile: response.data,
        meta: response.meta,
      }),
      providesTags: ["Profile", { type: "Post", id: "LIST" }],
    }),
    updateProfile: build.mutation<
      {
        name: string
        username: string
        avatar: string
        bio: string
        country: string
        usernameChangeCount: number
        formerUsernames: string[]
      },
      UpdateProfileBody
    >({
      query: (body) => ({
        url: "/data/me/profile",
        method: "PUT",
        body,
      }),
      transformResponse: (response: { data: any }) => response.data,
      invalidatesTags: ["Profile", "User"],
    }),
    getSettingsSection: build.query<
      { section: ApiSettingsSection; data: unknown },
      ApiSettingsSection
    >({
      query: (section) => `/data/me/settings/${section}`,
      transformResponse: (
        response: SettingsResponse<ApiSettingsSection>,
        _error,
        section
      ) => ({ section, data: response.data }),
      providesTags: ["Settings"],
    }),
    updateSettingsSection: build.mutation<
      { section: ApiSettingsSection; data: unknown },
      { section: ApiSettingsSection; body: Record<string, unknown> }
    >({
      query: ({ section, body }) => ({
        url: `/data/me/settings/${section}`,
        method: "PUT",
        body,
      }),
      transformResponse: (response, _error, arg) => ({
        section: arg.section,
        data: (response as { data: unknown }).data,
      }),
      invalidatesTags: ["Settings", "Profile"],
    }),
    changePassword: build.mutation<
      { passwordLastChange: string },
      { currentPassword: string; newPassword: string }
    >({
      query: (body) => ({
        url: "/data/me/password",
        method: "PUT",
        body,
      }),
      transformResponse: (response: { data: any }) => response.data,
      invalidatesTags: ["Settings"],
    }),
    requestEmailChange: build.mutation<MessageResponse, { newEmail: string }>({
      query: (body) => ({
        url: "/data/me/email/request",
        method: "POST",
        body,
      }),
    }),
    verifyCurrentEmailCode: build.mutation<MessageResponse, { code: string }>({
      query: (body) => ({
        url: "/data/me/email/verify-current",
        method: "POST",
        body,
      }),
    }),
    resendCurrentEmailCode: build.mutation<MessageResponse, void>({
      query: () => ({
        url: "/data/me/email/resend-current",
        method: "POST",
      }),
    }),
    resendNewEmailCode: build.mutation<MessageResponse, void>({
      query: () => ({
        url: "/data/me/email/resend-new",
        method: "POST",
      }),
    }),
    verifyNewEmailCode: build.mutation<{ email: string }, { code: string }>({
      query: (body) => ({
        url: "/data/me/email/verify-new",
        method: "POST",
        body,
      }),
      transformResponse: (response: { data: any }) => response.data,
      invalidatesTags: ["User", "Profile"],
    }),
    deactivateAccount: build.mutation<
      { status: "deactive"; duration: "2-days" | "1-week" | "1-month" | "6-months"; deactivatedAt: string },
      { reason: string; duration: string }
    >({
      query: (body) => ({
        url: "/data/me/deactivate",
        method: "POST",
        body,
      }),
      transformResponse: (response: { data: any }) => response.data,
    }),
    deleteAccount: build.mutation<
      { status: "deleted"; deletedAt: string },
      { reason: string; password: string }
    >({
      query: (body) => ({
        url: "/data/me",
        method: "DELETE",
        body,
      }),
      transformResponse: (response: { data: any }) => response.data,
    }),
    cancelDeletion: build.mutation<{ status: "active" }, void>({
      query: () => ({
        url: "/data/me/deletion/cancel",
        method: "POST",
      }),
      transformResponse: (response: { data: any }) => response.data,
      invalidatesTags: ["User"],
    }),
    getActivitySection: build.query<
      Paginated<ApiPost>,
      { section: "likes" | "saved" | "dislikes" | "comments" } & PaginationQuery
    >({
      query: ({ section, ...params }) => ({
        url: `/data/me/activities/${section}`,
        params,
      }),
      transformResponse: (response: ApiEnvelope<ApiPost[]>) =>
        toPaginated(response),
      providesTags: ["Post", "Profile"],
    }),
    getRelationUsers: build.query<
      Paginated<ApiRelationUser>,
      { relation: UserRelation } & PaginationQuery
    >({
      query: ({ relation, ...params }) => ({
        url: `/data/me/${relation}`,
        params,
      }),
      transformResponse: (response: ApiEnvelope<ApiRelationUser[]>) =>
        toPaginated(response),
      providesTags: ["User", "Profile"],
    }),
    getFollowRequests: build.query<
      Paginated<ApiFollowRequestUser>,
      PaginationQuery | void
    >({
      query: (params) => ({ url: "/data/me/follow-requests", params: params ?? {} }),
      transformResponse: (response: ApiEnvelope<ApiFollowRequestUser[]>) =>
        toPaginated(response),
      providesTags: ["User"],
    }),
    getSentFollowRequests: build.query<
      Paginated<ApiFollowRequestUser>,
      PaginationQuery | void
    >({
      query: (params) => ({
        url: "/data/me/sent-follow-requests",
        params: params ?? {},
      }),
      transformResponse: (response: ApiEnvelope<ApiFollowRequestUser[]>) =>
        toPaginated(response),
      providesTags: ["User"],
    }),
    confirmFollowRequest: build.mutation<
      { id: string; isFollowing: boolean },
      string
    >({
      query: (userId) => ({
        url: `/data/me/follow-requests/${userId}/confirm`,
        method: "POST",
      }),
      transformResponse: (response: { data: any }) => response.data,
      invalidatesTags: [
        "User",
        "Profile",
        "Post",
        { type: "Notification", id: "LIST" },
        { type: "Notification", id: "UNREAD" },
      ],
    }),
    deleteFollowRequest: build.mutation<
      { id: string; removed: boolean },
      string
    >({
      query: (userId) => ({
        url: `/data/me/follow-requests/${userId}`,
        method: "DELETE",
      }),
      transformResponse: (response: { data: any }) => response.data,
      invalidatesTags: [
        "User",
        "Profile",
        "Post",
        { type: "Notification", id: "LIST" },
        { type: "Notification", id: "UNREAD" },
      ],
    }),
    followUser: build.mutation<
      {
        id: string
        isFollowing?: boolean
        isRequested?: boolean
        requested?: boolean
      },
      string
    >({
      query: (userId) => ({
        url: `/data/me/following/${userId}`,
        method: "POST",
      }),
      transformResponse: (response: { data: any }) => response.data,
      invalidatesTags: ["User", "Profile", "Post"],
    }),
    unfollowUser: build.mutation<
      { id: string; isFollowing: boolean; isRequested?: boolean },
      string
    >({
      query: (userId) => ({
        url: `/data/me/following/${userId}`,
        method: "DELETE",
      }),
      transformResponse: (response: { data: any }) => response.data,
      invalidatesTags: ["User", "Profile", "Post"],
    }),
    removeFollower: build.mutation<{ id: string; removed: boolean }, string>({
      query: (userId) => ({
        url: `/data/me/followers/${userId}`,
        method: "DELETE",
      }),
      transformResponse: (response: { data: any }) => response.data,
      invalidatesTags: ["User", "Profile", "Post"],
    }),
    blockUser: build.mutation<{ id: string; isBlocked: boolean }, string>({
      query: (userId) => ({
        url: `/data/me/blocked/${userId}`,
        method: "POST",
      }),
      transformResponse: (response: { data: any }) => response.data,
      invalidatesTags: ["User", "Profile", "Post", "Chat"],
    }),
    unblockUser: build.mutation<{ id: string; isBlocked: boolean }, string>({
      query: (userId) => ({
        url: `/data/me/blocked/${userId}`,
        method: "DELETE",
      }),
      transformResponse: (response: { data: any }) => response.data,
      invalidatesTags: ["User", "Profile", "Post", "Chat"],
    }),
    muteUser: build.mutation<{ id: string; isMuted: boolean }, string>({
      query: (userId) => ({
        url: `/data/me/muted/${userId}`,
        method: "POST",
      }),
      transformResponse: (response: { data: any }) => response.data,
      invalidatesTags: ["User", "Profile"],
    }),
    unmuteUser: build.mutation<{ id: string; isMuted: boolean }, string>({
      query: (userId) => ({
        url: `/data/me/muted/${userId}`,
        method: "DELETE",
      }),
      transformResponse: (response: { data: any }) => response.data,
      invalidatesTags: ["User", "Profile"],
    }),
    searchUsers: build.query<Paginated<ApiUserSearchResult>, SearchUsersQuery>({
      query: (params) => ({ url: "/data/users/search", params }),
      transformResponse: (response: ApiEnvelope<ApiUserSearchResult[]>) =>
        toPaginated(response),
      providesTags: ["User"],
    }),
    getPublicProfile: build.query<
      ApiPublicProfile,
      { username: string } & ProfileQuery
    >({
      query: ({ username, ...params }) => ({
        url: `/data/users/${encodeURIComponent(username)}`,
        params,
      }),
      transformResponse: (response: ApiEnvelope<ApiPublicProfile>) =>
        response.data,
      providesTags: ["Profile", "User", { type: "Post", id: "LIST" }],
    }),
    getPublicFormerUsernames: build.query<
      Paginated<string>,
      { username: string } & PaginationQuery
    >({
      query: ({ username, ...params }) => ({
        url: `/data/users/${encodeURIComponent(username)}/former-usernames`,
        params,
      }),
      transformResponse: (response: ApiEnvelope<string[]>) =>
        toPaginated(response),
    }),
    getPublicRelationUsers: build.query<
      Paginated<ApiRelationUser>,
      {
        username: string
        relation: "followers" | "following"
      } & PaginationQuery
    >({
      query: ({ username, relation, ...params }) => ({
        url: `/data/users/${encodeURIComponent(username)}/${relation}`,
        params,
      }),
      transformResponse: (response: ApiEnvelope<ApiRelationUser[]>) =>
        toPaginated(response),
      providesTags: ["User", "Profile"],
    }),
  }),
})

export const {
  useGetMeQuery,
  useLogoutMutation,
  useRemoveSessionMutation,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useGetSettingsSectionQuery,
  useUpdateSettingsSectionMutation,
  useChangePasswordMutation,
  useRequestEmailChangeMutation,
  useVerifyCurrentEmailCodeMutation,
  useResendCurrentEmailCodeMutation,
  useResendNewEmailCodeMutation,
  useVerifyNewEmailCodeMutation,
  useDeactivateAccountMutation,
  useDeleteAccountMutation,
  useCancelDeletionMutation,
  useGetActivitySectionQuery,
  useGetRelationUsersQuery,
  useGetFollowRequestsQuery,
  useGetSentFollowRequestsQuery,
  useConfirmFollowRequestMutation,
  useDeleteFollowRequestMutation,
  useFollowUserMutation,
  useUnfollowUserMutation,
  useRemoveFollowerMutation,
  useBlockUserMutation,
  useUnblockUserMutation,
  useMuteUserMutation,
  useUnmuteUserMutation,
  useSearchUsersQuery,
  useGetPublicProfileQuery,
  useGetPublicFormerUsernamesQuery,
  useGetPublicRelationUsersQuery,
} = usersApi
