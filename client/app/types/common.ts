export type ID = string

export type Nullable<T> = T | null

export type Maybe<T> = T | null | undefined

export type Dictionary<T> = Record<ID, T>

export type ValueOf<T> = T[keyof T]

export type SortDirection = "asc" | "desc"

export type Pagination = {
  page: number
  pageSize: number
  total: number
  hasMore: boolean
}

export type SelectOption<TValue extends string = string> = {
  value: TValue
  label: string
}
