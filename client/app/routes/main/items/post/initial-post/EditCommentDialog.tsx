import { useEffect, useState } from "react"

import { Button } from "~/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog"
import { Field, FieldDescription, FieldLabel } from "~/components/ui/field"
import { Textarea } from "~/components/ui/textarea"

type EditCommentDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  value?: string
  onSave?: (value: string) => void
}

export default function EditCommentDialog({
  open,
  onOpenChange,
  value = "",
  onSave,
}: EditCommentDialogProps) {
  const [comment, setComment] = useState(value)
  const [touched, setTouched] = useState(false)
  const commentInvalid = touched && !comment.trim()

  useEffect(() => {
    if (open) {
      setComment(value)
    }
  }, [open, value])

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen)

    if (!nextOpen) {
      setComment(value)
    }
  }

  function handleSave() {
    onSave?.(comment)
    handleOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit comment</DialogTitle>
          <DialogDescription>Update your comment below.</DialogDescription>
        </DialogHeader>

        <Field className="gap-2" data-invalid={commentInvalid || undefined}>
          <FieldLabel htmlFor="edit-comment">Comment</FieldLabel>
          <Textarea
            id="edit-comment"
            name="comment"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            onBlur={() => setTouched(true)}
            aria-invalid={commentInvalid || undefined}
            aria-describedby="edit-comment-description"
            rows={5}
            required
          />
          <FieldDescription
            id="edit-comment-description"
            error={commentInvalid ? "Enter a comment." : undefined}
          >
            Edit your comment, then save the changes.
          </FieldDescription>
        </Field>

        <DialogFooter>
          <DialogClose>
            <Button variant="outline" type="button">
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="button"
            disabled={!comment.trim() || comment === value}
            onClick={handleSave}
          >
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
