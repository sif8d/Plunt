import {
  BookmarkIcon,
  HeartIcon,
  MessageCircleIcon,
  ThumbsDownIcon,
} from "lucide-react"

import {
  useDislikePostMutation,
  useLikePostMutation,
  useSavePostMutation,
  useUndislikePostMutation,
  useUnlikePostMutation,
  useUnsavePostMutation,
} from "~/api/posts"
import { Button } from "~/components/ui/button"
import { CardFooter } from "~/components/ui/card"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~/components/ui/tooltip"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError } from "~/lib/toast"
import type { ApiPost } from "~/types"

export default function PostFooter({
  post,
  commentsOpen = false,
  onToggleComments,
}: {
  post: ApiPost
  commentsOpen?: boolean
  onToggleComments?: () => void
}) {
  const [likePost, { isLoading: liking }] = useLikePostMutation()
  const [unlikePost, { isLoading: unliking }] = useUnlikePostMutation()
  const [dislikePost, { isLoading: disliking }] = useDislikePostMutation()
  const [undislikePost, { isLoading: undisliking }] = useUndislikePostMutation()
  const [savePost, { isLoading: saving }] = useSavePostMutation()
  const [unsavePost, { isLoading: unsavingPost }] = useUnsavePostMutation()

  async function run(action: () => Promise<unknown>) {
    try {
      await action()
    } catch (error) {
      toastError({
        title: "Could not update post",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <CardFooter className="flex items-center justify-between">
      <Tooltip>
        <TooltipTrigger>
          <Button
            variant="ghost"
            size="default"
            disabled={liking || unliking}
            className={
              post.likedByMe
                ? "text-red-500 hover:text-red-500"
                : "text-muted-foreground"
            }
            onClick={() =>
              void run(() =>
                post.likedByMe
                  ? unlikePost(post.id).unwrap()
                  : likePost(post.id).unwrap()
              )
            }
          >
            <HeartIcon className={post.likedByMe ? "fill-current" : undefined} />
            <span className="text-xs">{post.reactions.likes}</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>Like</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger>
          <Button
            variant="ghost"
            size="default"
            disabled={disliking || undisliking}
            className={
              post.dislikedByMe
                ? "text-primary hover:text-primary"
                : "text-muted-foreground"
            }
            onClick={() =>
              void run(() =>
                post.dislikedByMe
                  ? undislikePost(post.id).unwrap()
                  : dislikePost(post.id).unwrap()
              )
            }
          >
            <ThumbsDownIcon
              className={post.dislikedByMe ? "fill-current" : undefined}
            />
            <span className="text-xs">{post.reactions.dislikes}</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>Dislike</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger>
          <Button
            variant="ghost"
            size="default"
            disabled={!post.commentsEnabled}
            aria-expanded={commentsOpen}
            aria-controls={`comments-${post.id}`}
            className={
              commentsOpen
                ? "text-primary hover:text-primary"
                : "text-muted-foreground"
            }
            onClick={onToggleComments}
          >
            <MessageCircleIcon />
            <span className="text-xs">{post.reactions.comments}</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {!post.commentsEnabled
            ? "Comments are disabled"
            : commentsOpen
              ? "Hide comments"
              : "Comments"}
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger>
          <Button
            variant="ghost"
            size="default"
            disabled={saving || unsavingPost || !post.savingEnabled}
            className={
              post.savedByMe
                ? "text-primary hover:text-primary"
                : "text-muted-foreground"
            }
            onClick={() =>
              void run(() =>
                post.savedByMe
                  ? unsavePost(post.id).unwrap()
                  : savePost(post.id).unwrap()
              )
            }
          >
            <BookmarkIcon className={post.savedByMe ? "fill-current" : undefined} />
            <span className="text-xs">{post.reactions.saves}</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>Save</TooltipContent>
      </Tooltip>
    </CardFooter>
  )
}
