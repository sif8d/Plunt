import { useEffect, useState } from "react"

import { useGetPostQuery } from "~/api/posts"
import { Card, CardContent, CardDescription } from "~/components/ui/card"
import { Separator } from "~/components/ui/separator"
import { Spinner } from "~/components/ui/spinner"
import { formatPostDate } from "~/lib/format"
import { getTextDirection } from "~/lib/text-direction"
import type { ApiPost } from "~/types"
import PostViewSentinel from "../PostViewSentinel"
import CommentSection from "./CommentSecion"
import PostContent from "./PostContent"
import PostFooter from "./PostFooter"
import PostHeader from "./PostHeader"

export default function Post({
  postId,
  post: providedPost,
  comments = true,
  media = true,
  isOwner,
}: {
  postId?: string
  post?: ApiPost
  comments?: boolean
  media?: boolean
  isOwner?: boolean
}) {
  const {
    data: fetchedPost,
    isLoading,
    isError,
  } = useGetPostQuery(postId ?? "", {
    skip: !postId || Boolean(providedPost),
    refetchOnMountOrArgChange: true,
  })
  const post = providedPost ?? fetchedPost
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [views, setViews] = useState(post?.views ?? 0)

  useEffect(() => {
    setCommentsOpen(false)
  }, [post?.id])

  useEffect(() => {
    if (post) {
      setViews(post.views)
    }
  }, [post?.id, post?.views])

  if (!post) {
    if (isLoading) {
      return (
        <Card className="flex h-full w-full justify-center p-10">
          <Spinner />
        </Card>
      )
    }

    if (isError) {
      return (
        <Card className="h-full w-full bg-transparent p-6 ring-0">
          <CardDescription>Post unavailable.</CardDescription>
        </Card>
      )
    }

    return null
  }

  const postDir = getTextDirection(post.title || post.body)

  return (
    <Card className="w-full">
      <div className="relative">
        <PostViewSentinel key={post.id} postId={post.id} onViewed={setViews} />
        <PostHeader isOwner={isOwner} post={post} />
      </div>
      <PostContent post={post} media={media} />
      <CardContent>
        <CardDescription className="text-xs">
          {formatPostDate(post.createdAt)} · {views.toLocaleString()} Views
        </CardDescription>
      </CardContent>
      <PostFooter
        post={post}
        commentsOpen={comments && post.commentsEnabled && commentsOpen}
        onToggleComments={() => setCommentsOpen((open) => !open)}
      />
      {comments && post.commentsEnabled && commentsOpen && (
        <>
          <Separator />
          <CommentSection postId={post.id} />
        </>
      )}
    </Card>
  )
}
