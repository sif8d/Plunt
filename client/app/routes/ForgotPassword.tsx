import { REGEXP_ONLY_DIGITS } from "input-otp"
import { ArrowLeftIcon, MailIcon, RefreshCwIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router"

import {
  useForgotPasswordMutation,
  useResendForgotCodeMutation,
} from "~/api/auth"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "~/components/ui/input-otp"
import { Spinner } from "~/components/ui/spinner"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastInfo } from "~/lib/toast"
import AuthShell from "./auth/AuthShell"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const RESEND_SECONDS = 45
const EXPIRY_SECONDS = 300

export default function ForgotPassword() {
  const [email, setEmail] = useState("")
  const [verificationEmail, setVerificationEmail] = useState("")
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation()

  async function handleSendCode() {
    const normalizedEmail = email.trim()

    if (!EMAIL_PATTERN.test(normalizedEmail)) return

    try {
      await forgotPassword({ email: normalizedEmail }).unwrap()
      setVerificationEmail(normalizedEmail)
      toastInfo({
        title: "Reset code sent",
        description: `If that account exists, check ${normalizedEmail} for the 6-digit code.`,
      })
    } catch (error) {
      toastError({
        title: "Could not send reset code",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <AuthShell>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Reset your password</CardTitle>
          <CardDescription>
            Enter the email address associated with your account and we&apos;ll
            send you a 6-digit code to reset your password.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <FieldGroup className="gap-5">
            <Field>
              <FieldLabel htmlFor="reset-email">Email</FieldLabel>
              <Input
                id="reset-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)

                  if (verificationEmail) {
                    setVerificationEmail("")
                  }
                }}
                aria-describedby="reset-email-description"
                required
              />
              <FieldDescription id="reset-email-description">
                If an account exists, we&apos;ll email a code to this address.
              </FieldDescription>

              {verificationEmail && (
                <ForgotPasswordOtp email={verificationEmail} />
              )}
            </Field>
          </FieldGroup>
        </CardContent>

        <CardFooter className="flex-col items-stretch gap-2">
          {!verificationEmail && (
            <Button
              type="button"
              size="lg"
              className="w-full"
              disabled={!EMAIL_PATTERN.test(email.trim()) || isLoading}
              onClick={() => void handleSendCode()}
            >
              {isLoading ? <Spinner /> : <MailIcon />} Send reset code
            </Button>
          )}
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

function formatCountdown(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`
}

function ForgotPasswordOtp({ email }: { email: string }) {
  const navigate = useNavigate()
  const [code, setCode] = useState("")
  const [resendIn, setResendIn] = useState(RESEND_SECONDS)
  const [expiresIn, setExpiresIn] = useState(EXPIRY_SECONDS)
  const [status, setStatus] = useState(`We sent a 6-digit code to ${email}.`)
  const [invalid, setInvalid] = useState(false)
  const [resendCode, { isLoading: resending }] = useResendForgotCodeMutation()

  const expired = expiresIn <= 0
  const verified = code.length === 6

  useEffect(() => {
    const timer = window.setInterval(() => {
      setResendIn((seconds) => Math.max(seconds - 1, 0))
      setExpiresIn((seconds) => Math.max(seconds - 1, 0))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (expired && !verified) {
      setStatus("That code has expired. Request a new code to continue.")
    }
  }, [expired, verified])

  function handleCodeChange(value: string) {
    setCode(value)
    setInvalid(false)

    if (value.length < 6) {
      setStatus(`We sent a 6-digit code to ${email}.`)
      return
    }

    setStatus("Code entered. Continue to choose a new password.")
  }

  async function handleResend() {
    try {
      await resendCode({ email }).unwrap()
      setCode("")
      setInvalid(false)
      setResendIn(RESEND_SECONDS)
      setExpiresIn(EXPIRY_SECONDS)
      setStatus(`A new 6-digit code was sent to ${email}.`)
    } catch (error) {
      setInvalid(true)
      const message = getApiErrorMessage(error, "Could not resend the code.")
      setStatus(message)
      toastError({ title: "Could not resend code", description: message })
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border bg-muted/30 p-4">
      <Field data-invalid={invalid || expired || undefined}>
        <div className="flex items-center justify-between gap-3">
          <FieldLabel htmlFor="forgot-password-code">
            Verification code
          </FieldLabel>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-6 gap-1 px-2 text-xs"
            onClick={() => void handleResend()}
            disabled={resendIn > 0 || resending}
          >
            {resending ? <Spinner /> : <RefreshCwIcon />} Resend code
          </Button>
        </div>
        <InputOTP
          id="forgot-password-code"
          maxLength={6}
          pattern={REGEXP_ONLY_DIGITS}
          value={code}
          onChange={handleCodeChange}
          disabled={expired}
          invalid={invalid}
          containerClassName="justify-center"
          className="*:data-[slot=input-otp-slot]:size-10 *:data-[slot=input-otp-slot]:text-lg"
          aria-describedby="forgot-password-status"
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

        <FieldDescription
          id="forgot-password-status"
          className={
            invalid ? "text-destructive" : "flex w-full flex-row items-center justify-between tabular-nums"
          }
        >
          <span>{invalid ? status : `Resend code in ${formatCountdown(resendIn)}`}</span>
          {!invalid && <span>Expires in {formatCountdown(expiresIn)}</span>}
        </FieldDescription>
      </Field>

      {verified && (
        <Button
          type="button"
          onClick={() =>
            navigate("/reset-password", { state: { email, code } })
          }
        >
          Continue to reset password
        </Button>
      )}
    </div>
  )
}
