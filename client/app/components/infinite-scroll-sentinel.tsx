import { useEffect, useRef } from "react"

import { Spinner } from "~/components/ui/spinner"
import { useInView } from "~/hooks/use-in-view"

export default function InfiniteScrollSentinel({
  hasNextPage,
  isFetching = false,
  onLoadMore,
}: {
  hasNextPage: boolean
  isFetching?: boolean
  onLoadMore: () => void
}) {
  const requestedRef = useRef(false)

  useEffect(() => {
    if (!isFetching) {
      requestedRef.current = false
    }
  }, [isFetching])

  function handleInView() {
    if (!hasNextPage || isFetching || requestedRef.current) {
      return
    }

    requestedRef.current = true
    onLoadMore()
  }

  const sentinelRef = useInView<HTMLDivElement>(
    hasNextPage && !isFetching,
    handleInView
  )

  return (
    <>
      {isFetching && hasNextPage ? (
        <div className="flex justify-center py-2" aria-live="polite">
          <Spinner />
        </div>
      ) : null}
      <div
        ref={sentinelRef}
        data-slot="pagination-sentinel"
        data-has-next-page={hasNextPage ? "true" : "false"}
        aria-hidden="true"
        className="pointer-events-none h-px w-full"
      />
    </>
  )
}
