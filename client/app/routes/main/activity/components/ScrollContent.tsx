import { useState } from "react"

import { useGetActivitySectionQuery } from "~/api/users"
import InfiniteScrollSentinel from "~/components/infinite-scroll-sentinel"
import { Spinner } from "~/components/ui/spinner"
import { useAccumulatedItems } from "~/hooks/use-accumulated-items"
import type { ActivityScrollContentProps } from "~/types"
import Post2Item from "../../items/post/sec-post/Post2Item"
import ActivityEmpty from "./ActivityEmpty"

export default function ScrollContent({ value }: ActivityScrollContentProps) {
  const [page, setPage] = useState(1)
  const { data, currentData, isLoading, isError, isFetching } =
    useGetActivitySectionQuery({
      section: value,
      page,
      limit: 20,
    })
  const posts = useAccumulatedItems(currentData?.items, page, value)

  if (isLoading && posts.length === 0) {
    return (
      <div className="flex h-full justify-center py-10">
        <Spinner />
      </div>
    )
  }

  if (isError && !data && posts.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        Could not load this activity.
      </p>
    )
  }

  if (!data && posts.length === 0) {
    return (
      <div className="flex justify-center py-10">
        <Spinner />
      </div>
    )
  }

  if (data && data.items.length === 0 && posts.length === 0) {
    return <ActivityEmpty value={value} />
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid scroll-fade scrollbar-thin scrollbar-thumb-border scrollbar-gutter-both grid-cols-1 gap-2 p-1 sm:grid-cols-2">
        {posts.map((post) => {
          const comment = value === "comments" ? (post.comment ?? null) : null

          return (
            <Post2Item
              key={post.id}
              id={post.id}
              title={post.title}
              comment={comment}
              likes={comment ? undefined : post.reactions.likes}
              views={comment ? undefined : post.views}
            />
          )
        })}
      </div>
      <InfiniteScrollSentinel
        hasNextPage={Boolean(data?.meta.hasNextPage) && !isError}
        isFetching={isFetching}
        onLoadMore={() => setPage((current) => current + 1)}
      />
    </div>
  )
}
