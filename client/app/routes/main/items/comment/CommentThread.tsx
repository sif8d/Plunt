import { useCallback, useState } from "react"

import { useGetCommentRepliesQuery } from "~/api/comments"
import { Spinner } from "~/components/ui/spinner"
import { useInView } from "~/hooks/use-in-view"
import type { ApiComment } from "~/types"
import CommentItem from "../post/initial-post/CommentItem"

const REPLIES_PAGE_SIZE = 20

function ReplyPage({
  commentId,
  postId,
  page,
  isLastPage,
  onLoadMore,
}: {
  commentId: string
  postId: string
  page: number
  isLastPage: boolean
  onLoadMore: (page: number) => void
}) {
  const { data, isLoading, isError } = useGetCommentRepliesQuery({
    commentId,
    page,
    limit: REPLIES_PAGE_SIZE,
    order: "oldest",
  })

  const hasNextPage = Boolean(data?.meta.hasNextPage)
  const sentinelRef = useInView<HTMLDivElement>(
    isLastPage && hasNextPage,
    () => onLoadMore(page)
  )

  if (isLoading) {
    return <Spinner />
  }

  if (isError && !data) {
    return (
      <p className="text-xs text-muted-foreground">
        Could not load replies. Try again later.
      </p>
    )
  }

  if (!data) {
    return null
  }

  const replies: ApiComment[] = data.items

  return (
    <>
      {replies.map(reply => (
        <CommentItem key={reply.id} comment={reply} postId={postId} />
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
    </>
  )
}

export default function CommentThread({
  comment,
  postId,
}: {
  comment: ApiComment
  postId: string
}) {
  const [loadedPages, setLoadedPages] = useState(1)

  const handleLoadMore = useCallback((page: number) => {
    setLoadedPages(current => Math.max(current, page + 1))
  }, [])

  return (
    <div className="relative min-w-0">
      <div className="flex min-w-0 flex-col gap-2">
        <CommentItem comment={comment} postId={postId} />

        {comment.repliesCount > 0 && (
          <div className="flex min-w-0 flex-col gap-4 rounded-bl-2xl border-b border-l pb-4 pl-4 sm:ml-6 sm:pl-4">
            <span className="text-xs font-medium text-muted-foreground">
              {comment.repliesCount}{" "}
              {comment.repliesCount === 1 ? "reply" : "replies"}
            </span>
            {Array.from({ length: loadedPages }, (_, index) => {
              const page = index + 1

              return (
                <ReplyPage
                  key={page}
                  commentId={comment.id}
                  postId={postId}
                  page={page}
                  isLastPage={page === loadedPages}
                  onLoadMore={handleLoadMore}
                />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
