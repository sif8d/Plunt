import { useDeleteChatMutation } from "~/api/chat"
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

type DeleteChatDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function DeleteChatDialog({
  open,
  onOpenChange,
}: DeleteChatDialogProps) {
  const dispatch = useAppDispatch()
  const chatId = useAppSelector(state => selectSelectedId(state, "chat"))
  const [deleteChat, { isLoading }] = useDeleteChatMutation()

  async function handleDelete() {
    if (!chatId) return

    try {
      await deleteChat(chatId).unwrap()
      toastSuccess({ title: "Chat deleted" })
      dispatch(clearSelectedId("chat"))
      onOpenChange(false)
    } catch (error) {
      toastError({
        title: "Could not delete chat",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Do you really want to delete this chat?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This action can't be undone. It will delete all messages and media
            shared in this chat for both participants.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={!chatId || isLoading}
            onClick={() => void handleDelete()}
          >
            Delete chat
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
