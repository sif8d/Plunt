import { useState } from "react"

import { useGetFeedQuery } from "~/api/posts"
import InfiniteScrollSentinel from "~/components/infinite-scroll-sentinel"
import { Card, CardDescription } from "~/components/ui/card"
import { useAccumulatedItems } from "~/hooks/use-accumulated-items"
import { getApiErrorMessage } from "~/lib/api-error"
import { appUi } from "~/lib/ui"
import { useAppSelector } from "~/store/hooks"
import FallbackSpinner from "../../items/fallback/Spinner"
import Post from "../../items/post/initial-post/Post"

export default function Home() {
  const [page, setPage] = useState(1)
  const currentUserId = useAppSelector((state) => state.auth.user?.id)
  const { data, currentData, isLoading, isFetching, error } = useGetFeedQuery({
    page,
    limit: 20,
    order: "newest",
  })
  const posts = useAccumulatedItems(currentData?.items, page)

  if (isLoading && posts.length === 0) {
    return <FallbackSpinner />
  }
  if (!data && posts.length === 0) {
    return <FallbackSpinner />
  }

  return (
    <div className="flex w-full flex-col p-4">
      <div className={appUi("page", "flex h-full flex-col items-center gap-4")}>
        {error && posts.length === 0 ? (
          <Card className="bg-transparent ring-0">
            <CardDescription>
              {getApiErrorMessage(error, "Could not load the feed.")}
            </CardDescription>
          </Card>
        ) : data && data.items.length === 0 && posts.length === 0 ? (
          <Card className="bg-transparent ring-0">
            <CardDescription>
              No posts yet. Follow people or create the first post.
            </CardDescription>
          </Card>
        ) : (
          <>
            {posts.map((post) => (
              <Post
                key={post.id}
                post={post}
                isOwner={Boolean(
                  post.author && post.author.id === currentUserId
                )}
              />
            ))}
            <InfiniteScrollSentinel
              hasNextPage={Boolean(data?.meta.hasNextPage) && !error}
              isFetching={isFetching}
              onLoadMore={() => setPage((current) => current + 1)}
            />
          </>
        )}
      </div>
    </div>
  )
}
