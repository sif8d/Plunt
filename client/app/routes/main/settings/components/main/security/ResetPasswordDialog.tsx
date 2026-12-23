import { useState } from "react"

import { useChangePasswordMutation } from "~/api/users"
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
import { FieldGroup } from "~/components/ui/field"
import { PasswordField } from "~/components/ui/password-field"
import { Spinner } from "~/components/ui/spinner"
import { useDialog } from "~/hooks/use-dialog"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"

export default function ResetPasswordDialog() {
  const dialog = useDialog("resetPassword")
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [changePassword, { isLoading }] = useChangePasswordMutation()

  const passwordMismatch =
    confirmPassword.length > 0 && newPassword !== confirmPassword
  const passwordTooShort = newPassword.length > 0 && newPassword.length < 8

  function handleOpenChange(nextOpen: boolean) {
    dialog.setOpen(nextOpen)
    if (!nextOpen) {
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
    }
  }

  async function handleSubmit() {
    try {
      await changePassword({ currentPassword, newPassword }).unwrap()
      toastSuccess({ title: "Password updated" })
      handleOpenChange(false)
    } catch (error) {
      toastError({
        title: "Could not update password",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Dialog open={dialog.isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger>
        <Button variant="outline" id="password" type="button">
          Change
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reset password</DialogTitle>
          <DialogDescription>
            Enter your current password, then choose and confirm a new one.
          </DialogDescription>
        </DialogHeader>

        <div>
          <FieldGroup className="gap-4">
            <PasswordField
              id="current-password"
              label="Current password"
              value={currentPassword}
              onChange={setCurrentPassword}
              autoComplete="current-password"
              description="Enter your current account password."
            />
            <PasswordField
              id="new-password"
              label="New password"
              value={newPassword}
              onChange={setNewPassword}
              autoComplete="new-password"
              description="Must be at least 8 characters."
              error={
                passwordTooShort
                  ? "Password must be at least 8 characters."
                  : undefined
              }
            />
            <PasswordField
              id="confirm-password"
              label="Confirm password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              autoComplete="new-password"
              description="Repeat your new password exactly."
              error={passwordMismatch ? "Passwords do not match." : undefined}
            />
          </FieldGroup>

          <DialogFooter className="mt-6">
            <DialogClose>
              <Button variant="outline" type="button">
                Cancel
              </Button>
            </DialogClose>

            <Button
              type="button"
              disabled={
                isLoading ||
                !currentPassword ||
                !newPassword ||
                newPassword.length < 8 ||
                !confirmPassword ||
                passwordMismatch
              }
              onClick={() => void handleSubmit()}
            >
              {isLoading ? <Spinner /> : null}
              Reset password
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}
