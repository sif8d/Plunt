import { LogOutIcon } from "lucide-react"
import { useNavigate } from "react-router"
import { baseApi } from "~/api/base-api"
import { useLogoutMutation } from "~/api/users"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "~/components/ui/alert-dialog"
import { clearCredentials } from "~/features/auth/auth-slice"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError } from "~/lib/toast"
import { useAppDispatch, useAppSelector } from "~/store/hooks"

export default function LogoutDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [logout, { isLoading }] = useLogoutMutation()
  const accessToken = useAppSelector(state => state.auth.accessToken)

  async function handleLogout() {
    try {
      if (accessToken) {
        await logout({}).unwrap()
      }
    } catch (error) {
      toastError({
        title: "Could not log out",
        description: getApiErrorMessage(error),
      })
    } finally {
      dispatch(clearCredentials())
      dispatch(baseApi.util.resetApiState())
      onOpenChange(false)
      navigate("/login")
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogTrigger></AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <LogOutIcon />
          </AlertDialogMedia>
          <AlertDialogTitle>Log out?</AlertDialogTitle>
          <AlertDialogDescription>
            You'll need to sign in again to access your account.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isLoading}
            onClick={() => void handleLogout()}
          >
            Log out
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
