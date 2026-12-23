import MentionText from "~/components/mention-text"
import { Link } from "react-router"
import { CardContent, CardTitle } from "~/components/ui/card"
import { getTextDirection } from "~/lib/text-direction"
import type { ApiPost } from "~/types"
import { PostPictureItem } from "./PostPictureItem"

export default function PostContent({
  post,
  media = true,
}: {
  post: ApiPost
  media: boolean
}) {
  const titleDir = getTextDirection(post.title)
  const bodyDir = getTextDirection(post.body)

  return (
    <CardContent>
      {post.title && (
        <CardTitle dir={titleDir} className="mb-4">
          <MentionText text={post.title} />
        </CardTitle>
      )}
      {post.body && (
        <CardContent className="mb-4 p-0" dir={bodyDir}>
          <span className="whitespace-pre-wrap">
            <MentionText text={post.body} />
          </span>
        </CardContent>
      )}
      {post.tags.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {post.tags.map(tag => (
            <Link
              key={tag.id}
              to={`/tags?name=${encodeURIComponent(tag.name)}`}
              className="text-sm text-primary hover:underline"
            >
              #{tag.name}
            </Link>
          ))}
        </div>
      )}
      {media && post.media.length > 0 && (
        <PostPictureItem images={post.media} />
      )}
    </CardContent>
  )
}
