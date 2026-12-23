import { useState } from "react"

import { useMarkPostViewedMutation } from "~/api/posts"
import { useInView } from "~/hooks/use-in-view"

export default function PostViewSentinel({
  postId,
  onViewed,
}: {
  postId: string
  onViewed?: (views: number) => void
}) {
  const [markPostViewed] = useMarkPostViewedMutation()
  const [viewed, setViewed] = useState(false)
  const sentinelRef = useInView<HTMLDivElement>(!viewed, () => {
    setViewed(true)
    void markPostViewed(postId)
      .unwrap()
      .then(result => onViewed?.(result.views))
      .catch(() => setViewed(false))
  })

  return (
    <div
      ref={sentinelRef}
      data-slot="post-view-sentinel"
      data-post-id={postId}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-px"
    />
  )
}
