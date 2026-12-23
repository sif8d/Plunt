export type ApiResponse<T> = {
  data: T
  message?: string
}

export type PaginatedResponse<T> = {
  data: T[]
  page: number
  pageSize: number
  total: number
  hasMore: boolean
}

export type CursorResponse<T> = {
  data: T[]
  nextCursor: string | null
}

export type ApiError = {
  message: string
  code?: string | number
  fieldErrors?: Record<string, string>
}
