import type { ApiEnvelope, Paginated, PaginationMeta } from "~/types"

export const defaultMeta = (total: number, page = 1, limit = 20): PaginationMeta => {
  const totalPages = Math.ceil(total / limit)
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  }
}

export const toPaginated = <T>(
  response: ApiEnvelope<T[]>
): Paginated<T> => ({
  items: response.data,
  meta: response.meta ?? defaultMeta(response.data.length),
})

export const unwrapData = <T>(response: ApiEnvelope<T>): T => response.data
