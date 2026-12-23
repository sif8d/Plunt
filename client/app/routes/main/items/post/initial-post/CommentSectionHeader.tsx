import { useState } from "react"

import { useCreateCommentMutation } from "~/api/comments"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
} from "~/components/ui/input-group"
import { Spinner } from "~/components/ui/spinner"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"

export default function CommentSectionHeader({ postId }: { postId: string }) {
  const [commentInput, setCommentInput] = useState("")
  const [createComment, { isLoading }] = useCreateCommentMutation()

  async function handleSubmit() {
    const body = commentInput.trim()
    if (!body) return

    try {
      await createComment({ postId, body: { body } }).unwrap()
      setCommentInput("")
      toastSuccess({ title: "Comment posted" })
    } catch (error) {
      toastError({
        title: "Could not post comment",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Card className="rounded-none pt-0 ring-0">
      <CardHeader>
        <CardTitle>Comments</CardTitle>
      </CardHeader>
      <CardContent>
        <InputGroup>
          <InputGroupTextarea
            id={`comment-composer-${postId}`}
            placeholder="Write a comment..."
            aria-describedby="comment-composer-description"
            required
            value={commentInput}
            onChange={(e) => setCommentInput(e.target.value)}
          />
          <InputGroupAddon align="block-end" className="p-2">
            <Button
              disabled={commentInput.trim().length === 0 || isLoading}
              variant="default"
              size="sm"
              className="ml-auto"
              onClick={() => void handleSubmit()}
            >
              {isLoading ? <Spinner /> : null}
              Post
            </Button>
          </InputGroupAddon>
        </InputGroup>
      </CardContent>
    </Card>
  )
}
