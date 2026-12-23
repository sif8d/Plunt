import { useDeletePostMutation } from "~/api/posts"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "~/components/ui/alert-dialog"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"

type DeletePostDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  postId?: string | null
}

export default function DeletePostDialog({
  open,
  onOpenChange,
  postId,
}: DeletePostDialogProps) {
  const [deletePost, { isLoading }] = useDeletePostMutation()

  async function handleDelete() {
    if (!postId) return

    try {
      await deletePost(postId).unwrap()
      toastSuccess({ title: "Post deleted" })
      onOpenChange(false)
    } catch (error) {
      toastError({
        title: "Could not delete post",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this post?</AlertDialogTitle>
          <AlertDialogDescription>
            This post and its comments will be permanently removed. You can't
            undo this action.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={!postId || isLoading}
            onClick={() => void handleDelete()}
          >
            Delete post
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
