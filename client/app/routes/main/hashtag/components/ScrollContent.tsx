import { useState } from "react"

import { useGetTagPostsQuery } from "~/api/tags"
import InfiniteScrollSentinel from "~/components/infinite-scroll-sentinel"
import { Spinner } from "~/components/ui/spinner"
import { useAccumulatedItems } from "~/hooks/use-accumulated-items"
import Post2Item from "../../items/post/sec-post/Post2Item"

export default function ScrollContent({ name }: { name: string }) {
  const [page, setPage] = useState(1)
  const { data, currentData, isLoading, isError, isFetching } =
    useGetTagPostsQuery({
      name,
      page,
      limit: 20,
      order: "newest",
    })
  const posts = useAccumulatedItems(currentData?.items, page, name)

  if (isLoading && posts.length === 0) {
    return (
      <div className="flex justify-center py-6">
        <Spinner />
      </div>
    )
  }

  if (isError && !data && posts.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Could not load posts for this hashtag.
      </p>
    )
  }

  if (!data && posts.length === 0) {
    return (
      <div className="flex justify-center py-6">
        <Spinner />
      </div>
    )
  }

  if (data && data.items.length === 0 && posts.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No posts for this hashtag yet.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid h-full w-full grid-cols-1 items-start gap-2 p-1 sm:grid-cols-2">
        {posts.map((post) => (
          <Post2Item
            key={post.id}
            id={post.id}
            title={post.title}
            likes={post.reactions.likes}
            views={post.views}
          />
        ))}
      </div>
      <InfiniteScrollSentinel
        hasNextPage={Boolean(data?.meta.hasNextPage) && !isError}
        isFetching={isFetching}
        onLoadMore={() => setPage(current => current + 1)}
      />
    </div>
  )
}
