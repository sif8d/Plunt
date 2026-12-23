import { REGEXP_ONLY_DIGITS } from "input-otp"
import { ArrowLeftIcon, RefreshCwIcon } from "lucide-react"
import { useEffect, useState } from "react"
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router"

import { useResendCodeMutation, useVerifyEmailMutation } from "~/api/auth"
import { baseApi } from "~/api/base-api"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { Field, FieldDescription, FieldLabel } from "~/components/ui/field"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "~/components/ui/input-otp"
import { Spinner } from "~/components/ui/spinner"
import { SuccessScreen } from "~/components/ui/success-screen"
import { setCredentials } from "~/features/auth/auth-slice"
import { getApiErrorMessage } from "~/lib/api-error"
import { toUserSummary } from "~/lib/api-mappers"
import { toastError, toastSuccess } from "~/lib/toast"
import { useAppDispatch } from "~/store/hooks"
import type { ApiVerifyEmailResult } from "~/types"
import AuthShell from "./auth/AuthShell"

const RESEND_SECONDS = 45
const EXPIRY_SECONDS = 300

type EmailVerificationState = {
  email?: string
  devCode?: string
}

export default function EmailVerification() {
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [searchParams] = useSearchParams()
  const state = location.state as EmailVerificationState | null
  const email = (state?.email ?? searchParams.get("email") ?? "").trim()
  const devCode = state?.devCode
  const [verified, setVerified] = useState(false)

  if (!email) {
    return <Navigate to="/join" replace />
  }

  function handleVerified(result: ApiVerifyEmailResult) {
    dispatch(
      setCredentials({
        user: toUserSummary(result.user),
        accessToken: result.accessToken,
        refreshToken: result.token,
      })
    )
    dispatch(baseApi.util.resetApiState())
    setVerified(true)
    toastSuccess({ title: "Email verified" })
  }

  return (
    <AuthShell>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">
            {verified ? "Email verified" : "Verify your email"}
          </CardTitle>
          <CardDescription>
            {verified
              ? "Your email address is confirmed and your account is ready."
              : "Enter the code below to confirm your email address."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {verified ? (
            <SuccessScreen
              title="Email verified"
              description="Your email address has been confirmed successfully."
              continueLabel="Continue to Plunt"
              onContinue={() => navigate("/")}
            />
          ) : (
            <EmailVerificationOtp
              email={email}
              initialDevCode={devCode}
              onVerified={handleVerified}
            />
          )}
        </CardContent>

        {!verified && (
          <CardFooter className="flex-col items-stretch gap-2">
            <Button
              variant="outline"
              size="lg"
              className="w-full"
              render={<Link to="/join" />}
              nativeButton={false}
            >
              <ArrowLeftIcon /> Back to join
            </Button>
          </CardFooter>
        )}
      </Card>
    </AuthShell>
  )
}

function formatCountdown(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`
}

function EmailVerificationOtp({
  email,
  initialDevCode,
  onVerified,
}: {
  email: string
  initialDevCode?: string
  onVerified: (result: ApiVerifyEmailResult) => void
}) {
  const [code, setCode] = useState("")
  const [devCode, setDevCode] = useState<string | undefined>(initialDevCode)
  const [resendIn, setResendIn] = useState(RESEND_SECONDS)
  const [expiresIn, setExpiresIn] = useState(EXPIRY_SECONDS)
  const sentStatus = `We sent a 6-digit code to ${email}.`
  const devStatus = (value: string | undefined) =>
    value ? `Development mode: use code ${value}.` : sentStatus
  const [status, setStatus] = useState(() => devStatus(initialDevCode))
  const [invalid, setInvalid] = useState(false)
  const [verifyEmail, { isLoading: verifying }] = useVerifyEmailMutation()
  const [resendCode, { isLoading: resending }] = useResendCodeMutation()

  const expired = expiresIn <= 0

  useEffect(() => {
    const timer = window.setInterval(() => {
      setResendIn((seconds) => Math.max(seconds - 1, 0))
      setExpiresIn((seconds) => Math.max(seconds - 1, 0))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (expired) {
      setStatus("That code has expired. Request a new code to continue.")
    }
  }, [expired])

  async function handleCodeChange(value: string) {
    setCode(value)

    if (value.length < 6) {
      setInvalid(false)
      setStatus(devStatus(devCode))
      return
    }

    setStatus("Verifying code...")

    try {
      const result = await verifyEmail({ email, code: value }).unwrap()
      setInvalid(false)
      setStatus("Code verified.")
      onVerified(result)
    } catch (error) {
      setInvalid(true)
      const message = getApiErrorMessage(error, "That code is invalid.")
      setStatus(message)
      toastError({ title: "Verification failed", description: message })
    }
  }

  async function handleResend() {
    try {
      const result = await resendCode({ email }).unwrap()
      setDevCode(result.devCode)
      setCode("")
      setInvalid(false)
      setResendIn(RESEND_SECONDS)
      setExpiresIn(EXPIRY_SECONDS)
      setStatus(
        result.devCode
          ? devStatus(result.devCode)
          : `A new 6-digit code was sent to ${email}.`
      )
    } catch (error) {
      const message = getApiErrorMessage(error, "Could not resend the code.")
      setStatus(message)
      toastError({ title: "Could not resend code", description: message })
    }
  }

  return (
    <Field data-invalid={invalid || expired || undefined}>
      <div className="flex items-center justify-between gap-3">
        <FieldLabel htmlFor="email-verification-code">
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
      {devCode && (
        <p className="rounded-lg border border-dashed border-primary/40 bg-primary/5 px-3 py-2 text-center text-sm">
          Development mode code:{" "}
          <span className="font-mono font-semibold tracking-widest">
            {devCode}
          </span>
        </p>
      )}
      <InputOTP
        id="email-verification-code"
        maxLength={6}
        pattern={REGEXP_ONLY_DIGITS}
        value={code}
        onChange={(value) => void handleCodeChange(value)}
        disabled={expired || verifying}
        invalid={invalid}
        containerClassName="justify-center"
        className="*:data-[slot=input-otp-slot]:size-10 *:data-[slot=input-otp-slot]:text-lg"
        aria-describedby="email-verification-status"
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
      <div
        id="email-verification-status"
        aria-live="polite"
        aria-atomic="true"
        className="flex flex-wrap items-center justify-between gap-2"
      >
        <span
          className={
            invalid
              ? "text-xs text-destructive"
              : "text-xs text-muted-foreground"
          }
        >
          {status}
        </span>
        {verifying && <Spinner />}
      </div>
      <FieldDescription className="flex w-full flex-row items-center justify-between tabular-nums">
        <span>Resend code in {formatCountdown(resendIn)}</span>
        <span>Expires in {formatCountdown(expiresIn)}</span>
      </FieldDescription>
    </Field>
  )
}
