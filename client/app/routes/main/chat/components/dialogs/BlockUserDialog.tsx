import { useBlockUserMutation } from "~/api/users"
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

type BlockUserDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function BlockUserDialog({
  open,
  onOpenChange,
}: BlockUserDialogProps) {
  const userId = useAppSelector(state => selectSelectedId(state, "user"))
  const [blockUser, { isLoading }] = useBlockUserMutation()

  async function handleBlock() {
    if (!userId) return

    try {
      await blockUser(userId).unwrap()
      toastSuccess({ title: "User blocked" })
      onOpenChange(false)
    } catch (error) {
      toastError({
        title: "Could not block user",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Block this user?</AlertDialogTitle>
          <AlertDialogDescription>
            They won't be able to message you, follow you, or see your profile.
            You can unblock them anytime in settings.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={!userId || isLoading}
            onClick={() => void handleBlock()}
          >
            Block
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
