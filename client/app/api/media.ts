import { baseApi } from "./base-api"
import type { ApiEnvelope } from "~/types"

export type ApiUploadedMedia = {
  key: string
  url: string
  name: string
  size: number
  mime: string
}

export type UploadMediaResult = {
  files: ApiUploadedMedia[]
}

export type DeleteMediaResult = {
  deleted: number
  bytesFreed: number
  urls: string[]
}

export type ApiAvatarUploadResult = {
  url: string
  avatar: string
}

export type ApiAvatarDeleteResult = {
  avatar: string
}

export const mediaApi = baseApi.injectEndpoints({
  endpoints: build => ({
    uploadMedia: build.mutation<
      UploadMediaResult,
      { kind: "posts" | "chat"; files: File[] }
    >({
      query: ({ kind, files }) => {
        const formData = new FormData()
        formData.append("kind", kind)
        for (const file of files) {
          formData.append("files", file)
        }
        return {
          url: "/data/media/upload",
          method: "POST",
          body: formData,
        }
      },
      transformResponse: (response: ApiEnvelope<UploadMediaResult>) =>
        response.data,
      invalidatesTags: ["Settings"],
    }),
    deleteMedia: build.mutation<DeleteMediaResult, { urls: string[] }>({
      query: body => ({
        url: "/data/media",
        method: "DELETE",
        body,
      }),
      transformResponse: (response: ApiEnvelope<DeleteMediaResult>) =>
        response.data,
      invalidatesTags: ["Settings"],
    }),
    uploadAvatar: build.mutation<ApiAvatarUploadResult, File>({
      query: file => {
        const formData = new FormData()
        formData.append("file", file)
        return {
          url: "/data/me/avatar",
          method: "POST",
          body: formData,
        }
      },
      transformResponse: (response: ApiEnvelope<ApiAvatarUploadResult>) =>
        response.data,
      invalidatesTags: ["Profile", "User", "Settings"],
    }),
    deleteAvatar: build.mutation<ApiAvatarDeleteResult, void>({
      query: () => ({
        url: "/data/me/avatar",
        method: "DELETE",
      }),
      transformResponse: (response: ApiEnvelope<ApiAvatarDeleteResult>) =>
        response.data,
      invalidatesTags: ["Profile", "User", "Settings"],
    }),
  }),
})

export const {
  useUploadMediaMutation,
  useDeleteMediaMutation,
  useUploadAvatarMutation,
  useDeleteAvatarMutation,
} = mediaApi
