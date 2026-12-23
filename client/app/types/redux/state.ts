import type { ID, Pagination } from "../common"

export type RequestStatus = "idle" | "pending" | "fulfilled" | "rejected"

export type AsyncStatus = RequestStatus

export type SerializedError = {
  name?: string
  message: string
  code?: string | number
}

export type RequestState = {
  status: RequestStatus
  error: SerializedError | null
  lastFetchedAt: string | null
}

export type AsyncDataState<T> = RequestState & {
  data: T | null
}

export type EntityState<T extends { id: ID }> = {
  ids: ID[]
  entities: Record<ID, T>
}

export type AsyncEntityState<T extends { id: ID }> = EntityState<T> &
  RequestState & {
    selectedId: ID | null
    pagination: Pagination | null
  }
