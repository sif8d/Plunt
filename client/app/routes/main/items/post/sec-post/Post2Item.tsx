import { useEffect, useState } from "react"
import { useNavigate } from "react-router"

import MentionText from "~/components/mention-text"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { getTextDirection } from "~/lib/text-direction"
import PostViewSentinel from "../PostViewSentinel"

export default function Post2Item({
  id,
  title,
  name,
  body,
  meta = "",
  likes,
  views,
  comment = null,
}: {
  id?: string
  title?: string
  name?: string
  body?: string | null
  meta?: string
  likes?: number
  views?: number
  comment?: {
    id?: string
    body: string
    likes: number
    dislikes: number
  } | null
}) {
  const navigate = useNavigate()
  const displayTitle = title ?? name ?? ""
  const description = comment?.body ?? body ?? ""
  const clickable = Boolean(id)
  const [viewCount, setViewCount] = useState(views)

  useEffect(() => {
    setViewCount(views)
  }, [views, id])

  const displayMeta = comment
    ? `${comment.likes} likes · ${comment.dislikes} dislikes`
    : typeof likes === "number" && typeof viewCount === "number"
      ? `${likes} likes · ${viewCount} views`
      : meta

  return (
    <Card
      className={`relative ${
        clickable ? "cursor-pointer transition-colors hover:bg-muted/30" : ""
      }`}
      onClick={() => {
        if (id) navigate(`/p?postId=${encodeURIComponent(id)}`)
      }}
    >
      {id && (
        <PostViewSentinel
          key={id}
          postId={id}
          onViewed={(value) => {
            if (typeof views === "number") {
              setViewCount(value)
            }
          }}
        />
      )}
      <CardHeader>
        <CardTitle dir={getTextDirection(displayTitle)} className="truncate">
          <MentionText text={displayTitle || "Post"} />
        </CardTitle>
      </CardHeader>
      {description && (
        <CardContent className="flex flex-col gap-2">
          <span
            dir={getTextDirection(description)}
            className="line-clamp-1 text-sm text-muted-foreground"
          >
            <MentionText text={description} />
          </span>
        </CardContent>
      )}
      {displayMeta && (
        <CardFooter>
          <span className="text-xs text-muted-foreground">{displayMeta}</span>
        </CardFooter>
      )}
    </Card>
  )
}
