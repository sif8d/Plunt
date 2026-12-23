import { User2Icon } from "lucide-react"
import { Link } from "react-router"
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar"
import { CardDescription, CardHeader, CardTitle } from "~/components/ui/card"
import type { ApiPost } from "~/types"
import PostEllipsisActions from "./PostEllipsisActions"

export default function PostHeader({
  isOwner = false,
  post,
}: {
  isOwner?: boolean
  post: ApiPost
}) {
  const author = post.author

  return (
    <CardHeader className="flex flex-row items-center justify-between">
      <div className="flex min-w-0 flex-row items-center gap-2">
        <Avatar size="lg" className="shrink-0">
          <AvatarImage src={author?.avatar} alt={author?.name} />
          <AvatarFallback>
            <User2Icon className="text-muted-foreground" />
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col">
          <CardTitle className="truncate">
            {author ? (
              <Link to={`/profile?username=${encodeURIComponent(author.username)}`}>
                {author.name}
              </Link>
            ) : (
              "Unknown user"
            )}
          </CardTitle>
          <CardDescription className="truncate">
            {author ? `@${author.username}` : ""}
          </CardDescription>
        </div>
      </div>
      <PostEllipsisActions
        isOwner={isOwner}
        postId={post.id}
        authorId={author?.id}
        authorIsFollowing={author?.isFollowing}
        authorIsRequested={author?.isRequested}
      />
    </CardHeader>
  )
}
