import {
  HeartIcon,
  PenLineIcon,
  ReplyIcon,
  ThumbsDownIcon,
  TrashIcon,
  User2Icon,
} from "lucide-react"
import { useState } from "react"
import { Link } from "react-router"

import {
  useCreateCommentMutation,
  useDislikeCommentMutation,
  useLikeCommentMutation,
  useUndislikeCommentMutation,
  useUnlikeCommentMutation,
} from "~/api/comments"
import MentionText from "~/components/mention-text"
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "~/components/ui/card"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
} from "~/components/ui/input-group"
import { Spinner } from "~/components/ui/spinner"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~/components/ui/tooltip"
import { selectComment } from "~/features/selection/selection-slice"
import { useDialog } from "~/hooks/use-dialog"
import { getApiErrorMessage } from "~/lib/api-error"
import { formatRelativeDate } from "~/lib/format"
import { getTextDirection } from "~/lib/text-direction"
import { toastError } from "~/lib/toast"
import { useAppDispatch } from "~/store/hooks"
import type { ApiComment } from "~/types"

export default function CommentItem({
  comment,
  postId,
}: {
  comment: ApiComment
  postId: string
}) {
  const dispatch = useAppDispatch()
  const editDialog = useDialog("editComment")
  const deleteDialog = useDialog("deleteComment")
  const [replyOpen, setReplyOpen] = useState(false)
  const [replyText, setReplyText] = useState("")
  const [likeComment, { isLoading: liking }] = useLikeCommentMutation()
  const [unlikeComment, { isLoading: unliking }] = useUnlikeCommentMutation()
  const [dislikeComment, { isLoading: disliking }] = useDislikeCommentMutation()
  const [undislikeComment, { isLoading: undisliking }] =
    useUndislikeCommentMutation()
  const [createComment, { isLoading: replying }] = useCreateCommentMutation()
  const author = comment.author

  function selectTarget() {
    dispatch(selectComment({ id: comment.id, text: comment.body }))
  }

  async function run(action: () => Promise<unknown>) {
    try {
      await action()
    } catch (error) {
      toastError({
        title: "Could not update comment",
        description: getApiErrorMessage(error),
      })
    }
  }

  async function handleReply() {
    const body = replyText.trim()
    if (!body) return

    try {
      await createComment({
        postId,
        body: { body, parentId: comment.id },
      }).unwrap()
      setReplyText("")
      setReplyOpen(false)
    } catch (error) {
      toastError({
        title: "Could not reply",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Card className="bg-sidebar">
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <div className="flex min-w-0 flex-row items-center gap-2">
          <Avatar size="sm">
            <AvatarImage src={author?.avatar} alt={author?.name} />
            <AvatarFallback>
              <User2Icon className="text-muted-foreground" />
            </AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-col">
            <Link
              to={
                author
                  ? `/profile?username=${encodeURIComponent(author.username)}`
                  : "#"
              }
              className="truncate text-sm font-medium hover:underline"
            >
              {author?.name ?? "Unknown"}
            </Link>
            {author && (
              <span className="truncate text-xs text-muted-foreground">
                @{author.username}
              </span>
            )}
          </div>
        </div>
        <span className="shrink-0 text-xs text-muted-foreground">
          {formatRelativeDate(comment.date)}
          {comment.isEdited ? " · edited" : ""}
        </span>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-start gap-1.5">
          {comment.parentAuthor && (
            <Badge variant="secondary" className="mt-px">
              <Link
                to={`/profile?username=${encodeURIComponent(comment.parentAuthor.username.toLowerCase())}`}
                className="hover:underline"
              >
                @{comment.parentAuthor.username}
              </Link>
            </Badge>
          )}
          <span
            dir={getTextDirection(comment.body)}
            className="min-w-0 whitespace-pre-wrap"
          >
            <MentionText text={comment.body} />
          </span>
        </div>
      </CardContent>

      <CardFooter className="flex flex-row flex-wrap items-center justify-start gap-4">
        <Tooltip>
          <TooltipTrigger>
            <Button
              variant="ghost"
              size="sm"
              disabled={liking || unliking}
              className={
                comment.likedByMe
                  ? "text-red-500 hover:text-red-500"
                  : "text-muted-foreground"
              }
              onClick={() =>
                void run(() =>
                  comment.likedByMe
                    ? unlikeComment(comment.id).unwrap()
                    : likeComment(comment.id).unwrap()
                )
              }
            >
              <HeartIcon
                className={comment.likedByMe ? "fill-current" : undefined}
              />
              <span className="text-xs">{comment.likes}</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Like</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger>
            <Button
              variant="ghost"
              size="sm"
              disabled={disliking || undisliking}
              className={
                comment.dislikedByMe
                  ? "text-primary hover:text-primary"
                  : "text-muted-foreground"
              }
              onClick={() =>
                void run(() =>
                  comment.dislikedByMe
                    ? undislikeComment(comment.id).unwrap()
                    : dislikeComment(comment.id).unwrap()
                )
              }
            >
              <ThumbsDownIcon
                className={comment.dislikedByMe ? "fill-current" : undefined}
              />
              <span className="text-xs">{comment.dislikes}</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Dislike</TooltipContent>
        </Tooltip>

        {!comment.parentId && (
          <Tooltip>
            <TooltipTrigger>
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground"
                onClick={() => {
                  setReplyOpen((open) => !open)
                  setReplyText("")
                }}
              >
                <ReplyIcon />
                <span className="text-xs">{comment.repliesCount}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Reply</TooltipContent>
          </Tooltip>
        )}

        {comment.isMine && (
          <>
            <Tooltip>
              <TooltipTrigger>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Edit"
                  className="text-muted-foreground"
                  onClick={() => {
                    selectTarget()
                    editDialog.open()
                  }}
                >
                  <PenLineIcon />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Edit</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger>
                <Button
                  variant="destructive"
                  size="sm"
                  aria-label="Delete"
                  onClick={() => {
                    selectTarget()
                    deleteDialog.open()
                  }}
                >
                  <TrashIcon />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Delete</TooltipContent>
            </Tooltip>
          </>
        )}
      </CardFooter>

      {replyOpen && (
        <CardContent className="flex flex-col gap-2 pt-0">
          <InputGroup>
            <InputGroupTextarea
              placeholder="Write a reply..."
              value={replyText}
              onChange={(event) => setReplyText(event.target.value)}
            />
            <InputGroupAddon align="block-end" className="p-2">
              <Button
                disabled={!replyText.trim() || replying}
                onClick={() => void handleReply()}
                className="ml-auto"
              >
                {replying ? <Spinner /> : null}
                Reply
              </Button>
            </InputGroupAddon>
          </InputGroup>
        </CardContent>
      )}
    </Card>
  )
}
