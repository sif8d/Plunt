import { useMuteUserMutation } from "~/api/users"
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
import { selectSelectedId } from "~/features/selection/selectors"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"
import { useAppSelector } from "~/store/hooks"

type MuteUserDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function MuteUserDialog({
  open,
  onOpenChange,
}: MuteUserDialogProps) {
  const userId = useAppSelector(state => selectSelectedId(state, "user"))
  const [muteUser, { isLoading }] = useMuteUserMutation()

  async function handleMute() {
    if (!userId) return

    try {
      await muteUser(userId).unwrap()
      toastSuccess({ title: "User muted" })
      onOpenChange(false)
    } catch (error) {
      toastError({
        title: "Could not mute user",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Mute this user?</AlertDialogTitle>
          <AlertDialogDescription>
            You won't receive notifications from this person. They won't be
            notified that you muted them.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={!userId || isLoading}
            onClick={() => void handleMute()}
          >
            Mute
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
