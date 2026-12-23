type ErrorLike = {
  status?: number | string
  data?: unknown
  message?: string
}

export const getApiErrorMessage = (
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string => {
  if (!error || typeof error !== "object") {
    return fallback
  }

  const value = error as ErrorLike

  if (typeof value.data === "string" && value.data.trim()) {
    return value.data
  }

  if (value.data && typeof value.data === "object") {
    const data = value.data as { message?: unknown; name?: unknown }
    if (typeof data.message === "string" && data.message.trim()) {
      return data.message
    }
  }

  if (typeof value.message === "string" && value.message.trim()) {
    return value.message
  }

  return fallback
}
