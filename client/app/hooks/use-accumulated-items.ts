import { useEffect, useState } from "react"

type AccumulatedState<T> = {
  key: string
  pages: Record<number, T[]>
}

export function useAccumulatedItems<T>(
  items: T[] | undefined,
  page: number,
  resetKey = ""
): T[] {
  const [state, setState] = useState<AccumulatedState<T>>({
    key: resetKey,
    pages: {},
  })

  useEffect(() => {
    if (!items) return

    setState((current) => {
      if (current.key !== resetKey) {
        return { key: resetKey, pages: { [page]: items } }
      }

      return { key: resetKey, pages: { ...current.pages, [page]: items } }
    })
  }, [items, page, resetKey])

  if (state.key !== resetKey) {
    return items && page === 1 ? items : []
  }

  const pages =
    items !== undefined && state.pages[page] !== items
      ? { ...state.pages, [page]: items }
      : state.pages

  return Object.keys(pages)
    .map(Number)
    .sort((left, right) => left - right)
    .flatMap((pageNumber) => pages[pageNumber] ?? [])
}
