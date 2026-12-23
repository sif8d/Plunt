import { useCallback, useState } from "react"

import { useGetPostCommentsQuery } from "~/api/comments"
import { Spinner } from "~/components/ui/spinner"
import { useInView } from "~/hooks/use-in-view"
import type { ApiComment } from "~/types"
import CommentThread from "../../comment/CommentThread"
import CommentSectionHeader from "./CommentSectionHeader"

const COMMENTS_PAGE_SIZE = 20

function CommentPage({
  postId,
  page,
  isLastPage,
  onLoadMore,
}: {
  postId: string
  page: number
  isLastPage: boolean
  onLoadMore: (page: number) => void
}) {
  const { data, isLoading, isError } = useGetPostCommentsQuery({
    postId,
    page,
    limit: COMMENTS_PAGE_SIZE,
    order: "newest",
  })

  const hasNextPage = Boolean(data?.meta.hasNextPage)
  const sentinelRef = useInView<HTMLDivElement>(
    isLastPage && hasNextPage,
    () => onLoadMore(page)
  )

  if (isLoading) {
    return (
      <div className="flex justify-center px-6 py-4">
        <Spinner />
      </div>
    )
  }

  if (isError && !data) {
    return (
      <p className="px-6 py-4 text-sm text-muted-foreground">
        Could not load comments. Try again later.
      </p>
    )
  }

  if (!data) {
    return null
  }

  const comments: ApiComment[] = data.items

  if (comments.length === 0) {
    return page === 1 ? (
      <p className="px-6 py-4 text-sm text-muted-foreground">
        No comments yet. Start the conversation.
      </p>
    ) : null
  }

  return (
    <div className="flex flex-col gap-4 px-6">
      {comments.map(comment => (
        <CommentThread key={comment.id} comment={comment} postId={postId} />
      ))}
      {isLastPage && hasNextPage && (
        <div
          ref={sentinelRef}
          data-slot="pagination-sentinel"
          data-has-next-page="true"
          aria-hidden="true"
          className="pointer-events-none h-px w-full"
        />
      )}
    </div>
  )
}

export default function CommentSection({ postId }: { postId: string }) {
  const [loadedPages, setLoadedPages] = useState(1)

  const handleLoadMore = useCallback((page: number) => {
    setLoadedPages(current => Math.max(current, page + 1))
  }, [])

  return (
    <div id={`comments-${postId}`} className="flex w-full flex-col pb-4">
      <CommentSectionHeader postId={postId} />
      {Array.from({ length: loadedPages }, (_, index) => {
        const page = index + 1

        return (
          <CommentPage
            key={page}
            postId={postId}
            page={page}
            isLastPage={page === loadedPages}
            onLoadMore={handleLoadMore}
          />
        )
      })}
    </div>
  )
}
