import { ArrowLeftIcon, CheckIcon } from "lucide-react"
import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router"

import { useResetPasswordMutation } from "~/api/auth"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { FieldGroup } from "~/components/ui/field"
import { PasswordField } from "~/components/ui/password-field"
import { Spinner } from "~/components/ui/spinner"
import { SuccessScreen } from "~/components/ui/success-screen"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"
import AuthShell from "./auth/AuthShell"

type ResetState = {
  email?: string
  code?: string
}

export default function ResetPasswordForm() {
  const navigate = useNavigate()
  const location = useLocation()
  const state = (location.state as ResetState | null) ?? {}
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resetPassword, { isLoading }] = useResetPasswordMutation()

  const passwordMismatch =
    confirmPassword.length > 0 && password !== confirmPassword
  const passwordTooShort = password.length > 0 && password.length < 8

  async function handleResetPassword() {
    if (!state.email || !state.code) {
      setError("Request a new reset code before changing your password.")
      return
    }

    setError(null)

    try {
      await resetPassword({
        email: state.email,
        code: state.code,
        newPassword: password,
      }).unwrap()
      toastSuccess({
        title: "Password updated",
        description: "Sign in with your new password.",
      })
      setSuccess(true)
    } catch (err) {
      const message = getApiErrorMessage(err, "Could not reset your password.")
      setError(message)
      toastError({ title: "Reset failed", description: message })
    }
  }

  if (success) {
    return (
      <AuthShell>
        <SuccessScreen
          title="Password reset completed"
          description="Your password has been updated. Sign in with your new password to continue."
          continueLabel="Continue to sign in"
          onContinue={() => navigate("/login")}
        />
      </AuthShell>
    )
  }

  return (
    <AuthShell>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Set a new password</CardTitle>
          <CardDescription>
            Choose a new password for your Plunt account.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <FieldGroup className="gap-5">
            <PasswordField
              id="new-password"
              label="New password"
              value={password}
              onChange={setPassword}
              placeholder="Enter a new password"
              autoComplete="new-password"
              description="Must be at least 8 characters."
              error={
                passwordTooShort
                  ? "Password must be at least 8 characters."
                  : undefined
              }
            />
            <PasswordField
              id="confirm-new-password"
              label="Confirm password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Repeat your new password"
              autoComplete="new-password"
              description="Repeat your password exactly."
              error={passwordMismatch ? "Passwords do not match." : undefined}
            />
          </FieldGroup>
          {(error || (!state.email && !state.code)) && (
            <p className="mt-4 text-sm text-destructive">
              {error ?? "No reset code found. Request a new code from the forgot password page."}
            </p>
          )}
        </CardContent>

        <CardFooter className="flex-col items-stretch gap-2">
          <Button
            type="button"
            size="lg"
            className="w-full"
            disabled={
              isLoading ||
              !password ||
              password.length < 8 ||
              !confirmPassword ||
              passwordMismatch ||
              !state.email ||
              !state.code
            }
            onClick={() => void handleResetPassword()}
          >
            {isLoading ? <Spinner /> : <CheckIcon />} Reset password
          </Button>
          <Button
            variant="ghost"
            size="lg"
            className="w-full"
            render={<Link to="/login" />}
            nativeButton={false}
          >
            <ArrowLeftIcon /> Back to sign in
          </Button>
        </CardFooter>
      </Card>
    </AuthShell>
  )
}
