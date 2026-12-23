import type { ID } from "../common"

export type UploadState = "idle" | "uploading" | "processing" | "error" | "done"

export type MediaVariant = "icon" | "image"

export type MediaOrigin = "all" | "received" | "uploaded"

export type MediaAsset = {
  id: ID
  name: string
  meta: string
  src?: string
  alt?: string
  url?: string
  mimeType?: string
  sizeBytes?: number
  origin?: MediaOrigin
}

export type MediaUpload = {
  id: ID
  name: string
  meta: string
  src?: string
  state: UploadState
}
