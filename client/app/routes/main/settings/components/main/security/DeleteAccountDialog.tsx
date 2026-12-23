import { ChevronDownIcon } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router"

import { baseApi } from "~/api/base-api"
import { useDeleteAccountMutation } from "~/api/users"
import { Button } from "~/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { Spinner } from "~/components/ui/spinner"
import { clearCredentials } from "~/features/auth/auth-slice"
import { useDialog } from "~/hooks/use-dialog"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"
import type { DeleteAccountReason, SettingOption } from "~/types"
import { useAppDispatch } from "~/store/hooks"

const reasonOptions: SettingOption<DeleteAccountReason>[] = [
  { value: "privacy-concerns", label: "Privacy concerns" },
  { value: "security-concerns", label: "Security concerns" },
  { value: "too-many-accounts", label: "Too many accounts" },
  { value: "switching-platform", label: "Switching platforms" },
  { value: "not-using-anymore", label: "Not using it anymore" },
  { value: "other", label: "Other" },
]

export default function DeleteAccountDialog() {
  const dialog = useDialog("deleteAccount")
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [reason, setReason] = useState<DeleteAccountReason>("privacy-concerns")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [deleteAccount, { isLoading }] = useDeleteAccountMutation()

  const selectedReason = reasonOptions.find(
    option => option.value === reason
  )!
  const passwordMismatch =
    confirmPassword.length > 0 && password !== confirmPassword

  function handleOpenChange(nextOpen: boolean) {
    dialog.setOpen(nextOpen)
    if (!nextOpen) {
      setReason("privacy-concerns")
      setPassword("")
      setConfirmPassword("")
    }
  }

  async function handleDelete() {
    try {
      await deleteAccount({ reason, password }).unwrap()
      toastSuccess({
        title: "Account deletion requested",
        description: "Sign in during the next 48 hours if you want to cancel it.",
      })
      handleOpenChange(false)
      dispatch(clearCredentials())
      dispatch(baseApi.util.resetApiState())
      navigate("/login")
    } catch (error) {
      toastError({
        title: "Could not delete account",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Dialog open={dialog.isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger>
        <Button variant="destructive" id="delete-account" type="button">
          Continue
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete account</DialogTitle>
          <DialogDescription>
            Permanently remove your account and all associated data.
          </DialogDescription>
        </DialogHeader>

        <FieldGroup className="gap-5">
          <Field>
            <FieldTitle>Reason</FieldTitle>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button
                  variant="outline"
                  id="delete-account-reason"
                  type="button"
                  className="w-full justify-between font-normal"
                >
                  {selectedReason.label}
                  <ChevronDownIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-64">
                <DropdownMenuGroup>
                  <DropdownMenuRadioGroup
                    value={reason}
                    onValueChange={nextValue =>
                      setReason(nextValue as DeleteAccountReason)
                    }
                  >
                    {reasonOptions.map(option => (
                      <DropdownMenuRadioItem
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <FieldDescription>
              Tell us why you want to delete your account.
            </FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="delete-account-password">Password</FieldLabel>
            <Input
              id="delete-account-password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              required
            />
            <FieldDescription>
              Enter your current password to continue.
            </FieldDescription>
          </Field>

          <Field data-invalid={passwordMismatch || undefined}>
            <FieldLabel htmlFor="delete-account-confirm-password">
              Confirm password
            </FieldLabel>
            <Input
              id="delete-account-confirm-password"
              name="confirmPassword"
              type="password"
              autoComplete="current-password"
              value={confirmPassword}
              onChange={event => setConfirmPassword(event.target.value)}
              aria-invalid={passwordMismatch || undefined}
              required
            />
            <FieldDescription
              error={passwordMismatch ? "Passwords do not match." : undefined}
            >
              Repeat your current password exactly.
            </FieldDescription>
          </Field>
        </FieldGroup>

        <FieldDescription>
          Deleting your account schedules it for permanent removal. You can
          cancel this request within 48 hours by signing in.
        </FieldDescription>

        <DialogFooter>
          <DialogClose>
            <Button variant="outline" type="button">
              Cancel
            </Button>
          </DialogClose>
          <Button
            variant="destructive"
            type="button"
            disabled={
              !password || !confirmPassword || passwordMismatch || isLoading
            }
            onClick={() => void handleDelete()}
          >
            {isLoading ? <Spinner /> : null}
            Delete account
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
