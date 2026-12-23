import { ArrowRightIcon } from "lucide-react"
import { useState } from "react"
import { Link, useNavigate } from "react-router"

import { useLoginMutation } from "~/api/auth"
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
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { PasswordField } from "~/components/ui/password-field"
import { Spinner } from "~/components/ui/spinner"
import { clearCredentials, setCredentials } from "~/features/auth/auth-slice"
import { getApiErrorMessage } from "~/lib/api-error"
import {
  clearDeactivationInfo,
  isDeactivateDuration,
  saveDeactivationInfo,
} from "~/lib/deactivation"
import { toUserSummary } from "~/lib/api-mappers"
import { getClientSession } from "~/lib/client-session"
import { toastError, toastSuccess } from "~/lib/toast"
import { useAppDispatch } from "~/store/hooks"
import AuthShell from "./auth/AuthShell"

export default function LoginForm() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [login, { isLoading }] = useLoginMutation()

  async function handleLogin() {
    if (!email.trim() || !password) return
    setError(null)

    try {
      const response = await login({
        emailOrUsername: email.trim(),
        password,
        session: getClientSession(),
      }).unwrap()

      if ("data" in response && response.data) {
        clearDeactivationInfo()
        dispatch(
          setCredentials({
            user: toUserSummary(response.data),
            accessToken: response.data.accessToken,
            refreshToken: response.data.token,
          })
        )
        dispatch(baseApi.util.resetApiState())
        toastSuccess({
          title: "Signed in",
          description: "Welcome back to Plunt.",
        })
        navigate("/", { replace: true })
        return
      }

      if ("status" in response && response.status === "deleted") {
        const fallbackName = email.trim().split("@")[0] || "Account"
        dispatch(
          setCredentials({
            user: {
              id: "",
              name: fallbackName,
              username: fallbackName,
              avatar: "",
              email: email.trim(),
            },
            accessToken: response.accessToken,
            refreshToken: response.token,
          })
        )
        dispatch(baseApi.util.resetApiState())
        toastError({
          title: "Account scheduled for deletion",
          description: response.message,
        })
        navigate("/cancel-account-deletion", { replace: true })
      }
    } catch (err) {
      const apiError = err as {
        status?: number | string
        data?: {
          status?: string
          duration?: unknown
          deactivatedAt?: unknown
          message?: string
        }
      }

      if (
        apiError.status === 403 &&
        apiError.data?.status === "deactive" &&
        typeof apiError.data.deactivatedAt === "string" &&
        isDeactivateDuration(apiError.data.duration)
      ) {
        saveDeactivationInfo({
          deactivatedAt: apiError.data.deactivatedAt,
          duration: apiError.data.duration,
        })
        dispatch(clearCredentials())
        navigate("/account-deactivated", { replace: true })
        return
      }

      const message = getApiErrorMessage(err, "Invalid email or password.")
      setError(message)
      toastError({ title: "Could not sign in", description: message })
    }
  }

  return (
    <AuthShell>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Welcome back</CardTitle>
          <CardDescription>
            Sign in to continue to your Plunt account.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-5">
          <FieldGroup className="gap-5">
            <Field>
              <FieldLabel htmlFor="login-email">Email or username</FieldLabel>
              <Input
                id="login-email"
                name="email"
                type="text"
                autoComplete="username"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-describedby="login-email-description"
                required
              />
              <FieldDescription id="login-email-description">
                Use the email address or username linked to your account.
              </FieldDescription>
            </Field>

            <div className="flex flex-col gap-2">
              <PasswordField
                id="login-password"
                label="Password"
                value={password}
                onChange={setPassword}
                placeholder="Enter your password"
                autoComplete="current-password"
                description="Enter the password linked to your account."
              />
              <div className="flex justify-end">
                <Button
                  variant="link"
                  size="sm"
                  className="h-auto p-0"
                  render={<Link to="/forgot-password" />}
                  nativeButton={false}
                >
                  Forgot password?
                </Button>
              </div>
            </div>
          </FieldGroup>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </CardContent>

        <CardFooter className="flex-col items-stretch gap-4">
          <Button
            type="button"
            size="lg"
            className="w-full"
            disabled={!email.trim() || !password || isLoading}
            onClick={() => void handleLogin()}
          >
            {isLoading ? <Spinner /> : null}
            Sign in <ArrowRightIcon />
          </Button>
          <CardDescription className="text-center">
            New to Plunt?{" "}
            <Link
              to="/join"
              className="text-foreground underline underline-offset-4 hover:text-primary"
            >
              Create an account
            </Link>
          </CardDescription>
        </CardFooter>
      </Card>
    </AuthShell>
  )
}
