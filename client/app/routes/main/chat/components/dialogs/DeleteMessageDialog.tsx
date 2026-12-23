import { useDeleteMessageMutation } from "~/api/chat"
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
import { clearSelectedId } from "~/features/selection/selection-slice"
import { selectSelectedId } from "~/features/selection/selectors"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"
import { useAppDispatch, useAppSelector } from "~/store/hooks"

type DeleteMessageDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function DeleteMessageDialog({
  open,
  onOpenChange,
}: DeleteMessageDialogProps) {
  const dispatch = useAppDispatch()
  const messageId = useAppSelector(state => selectSelectedId(state, "message"))
  const chatId = useAppSelector(state => selectSelectedId(state, "chat"))
  const [deleteMessage, { isLoading }] = useDeleteMessageMutation()

  async function handleDelete() {
    if (!messageId) return

    try {
      await deleteMessage({
        messageId,
        ...(chatId ? { chatId } : {}),
      }).unwrap()
      toastSuccess({ title: "Message deleted" })
      dispatch(clearSelectedId("message"))
      onOpenChange(false)
    } catch (error) {
      toastError({
        title: "Could not delete message",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this message?</AlertDialogTitle>
          <AlertDialogDescription>
            People may have already seen this message. Deleting it removes it
            for everyone in this chat, and you can't undo it.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={!messageId || isLoading}
            onClick={() => void handleDelete()}
          >
            Delete message
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
