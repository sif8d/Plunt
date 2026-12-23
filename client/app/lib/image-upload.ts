export const IMAGE_MAX_BYTES = 2 * 1024 * 1024
export const MAX_IMAGES_PER_UPLOAD = 5

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
] as const

export const IMAGE_ACCEPT = ALLOWED_IMAGE_TYPES.join(",")

export const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export const validateImageFiles = (
  files: File[],
  options: { maxFiles?: number; existingCount?: number } = {}
): { validFiles: File[]; error?: string } => {
  const maxFiles = options.maxFiles ?? MAX_IMAGES_PER_UPLOAD
  const existingCount = options.existingCount ?? 0
  const validFiles: File[] = []
  let error: string | undefined

  for (const file of files) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
      error = "Only JPEG, PNG, WebP, GIF, and AVIF images are allowed."
      continue
    }

    if (file.size > IMAGE_MAX_BYTES) {
      error = "Each image must be 2 MB or smaller."
      continue
    }

    if (existingCount + validFiles.length >= maxFiles) {
      error = `At most ${maxFiles} images can be selected.`
      break
    }

    validFiles.push(file)
  }

  return { validFiles, error }
}
