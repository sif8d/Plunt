import { REGEXP_ONLY_DIGITS } from "input-otp"
import { RefreshCwIcon } from "lucide-react"
import { useEffect, useState } from "react"

import {
  useRequestEmailChangeMutation,
  useResendCurrentEmailCodeMutation,
  useResendNewEmailCodeMutation,
  useVerifyCurrentEmailCodeMutation,
  useVerifyNewEmailCodeMutation,
} from "~/api/users"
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
import { Field, FieldDescription, FieldLabel } from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "~/components/ui/input-otp"
import { Spinner } from "~/components/ui/spinner"
import { updateUser } from "~/features/auth/auth-slice"
import { useDialog } from "~/hooks/use-dialog"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"
import { useAppDispatch, useAppSelector } from "~/store/hooks"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Step = "new-email" | "current-otp" | "new-otp"

export default function ChangeEmailDialog() {
  const dialog = useDialog("changeEmail")
  const dispatch = useAppDispatch()
  const currentEmail = useAppSelector(state => state.auth.user?.email ?? "")
  const [step, setStep] = useState<Step>("new-email")
  const [newEmail, setNewEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [requestChange, { isLoading: requesting }] = useRequestEmailChangeMutation()
  const [verifyCurrent, { isLoading: verifyingCurrent }] =
    useVerifyCurrentEmailCodeMutation()
  const [verifyNew, { isLoading: verifyingNew }] = useVerifyNewEmailCodeMutation()
  const [resendCurrent, { isLoading: resendingCurrent }] =
    useResendCurrentEmailCodeMutation()
  const [resendNew, { isLoading: resendingNew }] = useResendNewEmailCodeMutation()

  useEffect(() => {
    if (!dialog.isOpen) {
      setStep("new-email")
      setNewEmail("")
      setOtp("")
    }
  }, [dialog.isOpen])

  async function handleRequest() {
    try {
      await requestChange({ newEmail: newEmail.trim().toLowerCase() }).unwrap()
      setOtp("")
      setStep("current-otp")
    } catch (error) {
      toastError({
        title: "Could not request email change",
        description: getApiErrorMessage(error),
      })
    }
  }

  async function handleVerifyCurrent() {
    try {
      await verifyCurrent({ code: otp }).unwrap()
      setOtp("")
      setStep("new-otp")
    } catch (error) {
      toastError({
        title: "Verification failed",
        description: getApiErrorMessage(error),
      })
    }
  }

  async function handleVerifyNew() {
    try {
      const result = await verifyNew({ code: otp }).unwrap()
      dispatch(updateUser({ email: result.email }))
      toastSuccess({ title: "Email address updated" })
      setOtp("")
      dialog.close()
    } catch (error) {
      toastError({
        title: "Verification failed",
        description: getApiErrorMessage(error),
      })
    }
  }

  async function handleResend() {
    try {
      if (step === "current-otp") await resendCurrent().unwrap()
      else if (step === "new-otp") await resendNew().unwrap()
      setOtp("")
      toastSuccess({ title: "Verification code sent" })
    } catch (error) {
      toastError({
        title: "Could not resend code",
        description: getApiErrorMessage(error),
      })
    }
  }

  const otpBusy =
    step === "current-otp"
      ? verifyingCurrent || resendingCurrent
      : verifyingNew || resendingNew

  return (
    <Dialog open={dialog.isOpen} onOpenChange={dialog.setOpen}>
      <DialogTrigger>
        <Button variant="outline" id="email-address" type="button">
          Change
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Change email address</DialogTitle>
          <DialogDescription>
            {step === "new-email"
              ? "Enter the new email address you want to use."
              : step === "current-otp"
                ? `Enter the 6-digit code sent to your current email (${currentEmail}).`
                : `Enter the 6-digit code sent to ${newEmail}.`}
          </DialogDescription>
        </DialogHeader>

        {step === "new-email" ? (
          <>
            <Field>
              <FieldLabel htmlFor="new-email-address">New email address</FieldLabel>
              <Input
                id="new-email-address"
                type="email"
                value={newEmail}
                onChange={event => setNewEmail(event.target.value)}
                placeholder="you@example.com"
              />
              <FieldDescription>
                Current email: {currentEmail || "—"}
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
                disabled={!EMAIL_PATTERN.test(newEmail.trim()) || requesting}
                onClick={() => void handleRequest()}
              >
                {requesting ? <Spinner /> : null}
                Continue
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <Field>
              <div className="flex items-center justify-between">
                <FieldLabel htmlFor="change-email-code">Verification code</FieldLabel>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={otpBusy}
                  onClick={() => void handleResend()}
                >
                  <RefreshCwIcon /> Resend
                </Button>
              </div>
              <InputOTP
                id="change-email-code"
                maxLength={6}
                pattern={REGEXP_ONLY_DIGITS}
                value={otp}
                onChange={setOtp}
                containerClassName="justify-center"
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                </InputOTPGroup>
                <InputOTPSeparator />
                <InputOTPGroup>
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            </Field>
            <DialogFooter>
              <Button
                variant="outline"
                type="button"
                onClick={() => {
                  setOtp("")
                  setStep(step === "current-otp" ? "new-email" : "current-otp")
                }}
              >
                Back
              </Button>
              <Button
                type="button"
                disabled={otp.length !== 6 || otpBusy}
                onClick={() =>
                  void (step === "current-otp"
                    ? handleVerifyCurrent()
                    : handleVerifyNew())
                }
              >
                {otpBusy ? <Spinner /> : null}
                {step === "current-otp" ? "Continue" : "Confirm"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
