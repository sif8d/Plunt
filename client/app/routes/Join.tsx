import {
  ArrowRightIcon,
  CalendarDaysIcon,
  CheckIcon,
  XIcon,
} from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router"

import {
  useCheckUsernameAvailabilityQuery,
  useRegisterMutation,
} from "~/api/auth"
import { Button } from "~/components/ui/button"
import { Calendar } from "~/components/ui/calendar"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { Checkbox } from "~/components/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "~/components/ui/input-group"
import { Label } from "~/components/ui/label"
import { PasswordField } from "~/components/ui/password-field"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { Spinner } from "~/components/ui/spinner"
import { getApiErrorMessage } from "~/lib/api-error"
import { getClientSession } from "~/lib/client-session"
import { countries } from "~/lib/countries"
import { NAME_MAX_LENGTH } from "~/lib/limits"
import { toastError, toastInfo } from "~/lib/toast"
import AuthShell from "./auth/AuthShell"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USERNAME_PATTERN = /^[a-z0-9_.]{3,30}$/
const USERNAME_CHECK_DELAY_MS = 3000

const genders = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
  { label: "Prefer not to say", value: "prefer_not_to_say" },
] as const

const countryOptions = countries.map(option => ({
  value: option.iso,
  label: option.name,
}))

type GenderValue = (typeof genders)[number]["value"]

type UsernameStatus = "idle" | "checking" | "available" | "taken" | "error"

export default function JoinForm() {
  const navigate = useNavigate()
  const [dateOpen, setDateOpen] = useState(false)
  const [date, setDate] = useState<Date | undefined>(undefined)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [username, setUsername] = useState("")
  const [debouncedUsername, setDebouncedUsername] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [gender, setGender] = useState<GenderValue>("prefer_not_to_say")
  const [country, setCountry] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [register, { isLoading }] = useRegisterMutation()

  const passwordMismatch =
    confirmPassword.length > 0 && password !== confirmPassword
  const passwordTooShort = password.length > 0 && password.length < 8
  const normalizedUsername = username.trim().toLowerCase()
  const usernameFormatValid = USERNAME_PATTERN.test(normalizedUsername)

  useEffect(() => {
    if (!usernameFormatValid) {
      setDebouncedUsername("")
      return
    }

    const timer = window.setTimeout(() => {
      setDebouncedUsername(normalizedUsername)
    }, USERNAME_CHECK_DELAY_MS)

    return () => window.clearTimeout(timer)
  }, [normalizedUsername, usernameFormatValid])

  const usernameQueryArg =
    usernameFormatValid && debouncedUsername === normalizedUsername
      ? normalizedUsername
      : ""

  const {
    data: usernameAvailability,
    isFetching: checkingUsername,
    isError: usernameCheckError,
  } = useCheckUsernameAvailabilityQuery(usernameQueryArg, {
    skip: !usernameQueryArg,
  })

  let usernameStatus: UsernameStatus = "idle"
  if (normalizedUsername.length > 0 && usernameFormatValid) {
    if (!usernameQueryArg || checkingUsername) {
      usernameStatus = "checking"
    } else if (usernameCheckError) {
      usernameStatus = "error"
    } else if (usernameAvailability?.username === normalizedUsername) {
      usernameStatus = usernameAvailability.available ? "available" : "taken"
    } else {
      usernameStatus = "checking"
    }
  }

  const usernameTaken = usernameStatus === "taken"
  const usernameError = usernameStatus === "error"
  const usernameInvalid = usernameTaken || usernameError

  async function handleJoin() {
    const normalizedEmail = email.trim()
    const normalizedUsername = username.trim().toLowerCase()

    if (
      !name.trim() ||
      !normalizedEmail ||
      !normalizedUsername ||
      !USERNAME_PATTERN.test(normalizedUsername) ||
      usernameStatus !== "available" ||
      !password ||
      password.length < 8 ||
      !confirmPassword ||
      passwordMismatch ||
      !date ||
      !country ||
      !acceptedTerms ||
      !EMAIL_PATTERN.test(normalizedEmail)
    ) {
      return
    }

    setError(null)

    try {
      const result = await register({
        name: name.trim(),
        username: normalizedUsername,
        email: normalizedEmail,
        password,
        gender,
        country,
        dateOfBirth: date.toISOString(),
        session: getClientSession(),
      }).unwrap()

      toastInfo({
        title: result.devCode ? "Verification code ready" : "Verification code sent",
        description: result.devCode
          ? `Development mode code: ${result.devCode}`
          : `Check ${normalizedEmail} for the 6-digit code.`,
      })
      navigate("/email-verification", {
        state: { email: normalizedEmail, devCode: result.devCode },
      })
    } catch (err) {
      const message = getApiErrorMessage(err, "Could not create your account.")
      setError(message)
      toastError({ title: "Registration failed", description: message })
    }
  }

  return (
    <AuthShell wide>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Join Plunt</CardTitle>
          <CardDescription>
            Create your account to join the community.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-5">
          <FieldGroup className="gap-5">
            <Field>
              <FieldLabel htmlFor="join-name">Name</FieldLabel>
              <Input
                id="join-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Your name"
                value={name}
                maxLength={NAME_MAX_LENGTH}
                onChange={(event) => setName(event.target.value)}
                aria-describedby="join-name-description"
                required
              />
              <FieldDescription id="join-name-description">
                This is the name shown on your profile and posts.
                <span>
                  {name.length} / {NAME_MAX_LENGTH}
                </span>
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="join-email">Email</FieldLabel>
              <Input
                id="join-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-describedby="join-email-description"
                required
              />
              <FieldDescription id="join-email-description">
                We&apos;ll use this to secure your account.
              </FieldDescription>
            </Field>

            <Field data-invalid={usernameInvalid || undefined}>
              <FieldLabel htmlFor="join-username">Username</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="join-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  placeholder="yourhandle"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  aria-invalid={usernameInvalid || undefined}
                  aria-describedby="join-username-description"
                  required
                />
                <InputGroupAddon align="inline-end">
                  {usernameStatus === "checking" && <Spinner />}
                  {usernameStatus === "available" && (
                    <CheckIcon className="text-emerald-600" />
                  )}
                  {usernameInvalid && (
                    <XIcon className="text-destructive" />
                  )}
                </InputGroupAddon>
              </InputGroup>
              <FieldDescription
                id="join-username-description"
                className={usernameInvalid ? "text-destructive" : undefined}
              >
                {usernameStatus === "checking"
                  ? "Checking username availability..."
                  : usernameTaken
                    ? "That username is already taken. Try another one."
                    : usernameError
                      ? "Could not check username availability. Try again."
                      : usernameStatus === "available"
                        ? "That username is available."
                        : "This is how other people will find you."}
              </FieldDescription>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <PasswordField
                id="join-password"
                label="Password"
                value={password}
                onChange={setPassword}
                placeholder="Create a password"
                autoComplete="new-password"
                description="Must be at least 8 characters."
                error={
                  passwordTooShort
                    ? "Password must be at least 8 characters."
                    : undefined
                }
              />
              <PasswordField
                id="join-confirm-password"
                label="Confirm password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                placeholder="Repeat your password"
                autoComplete="new-password"
                description="Repeat your password exactly."
                error={passwordMismatch ? "Passwords do not match." : undefined}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="join-gender">Gender</FieldLabel>
                <Select
                  name="gender"
                  items={genders}
                  value={gender}
                  onValueChange={(value) => setGender(value as GenderValue)}
                >
                  <SelectTrigger
                    id="join-gender"
                    className="w-full"
                    aria-describedby="join-gender-description"
                  >
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {genders.map((genderOption) => (
                        <SelectItem
                          key={genderOption.value}
                          value={genderOption.value}
                        >
                          {genderOption.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FieldDescription id="join-gender-description">
                  Used to personalize your experience.
                </FieldDescription>
              </Field>

              <Field>
                <FieldLabel htmlFor="join-date">Date of birth</FieldLabel>
                <Popover open={dateOpen} onOpenChange={setDateOpen}>
                  <PopoverTrigger>
                    <Button
                      id="join-date"
                      type="button"
                      variant="outline"
                      className="w-full justify-start font-normal"
                      aria-describedby="join-date-description"
                    >
                      <CalendarDaysIcon />
                      {date
                        ? date.toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-auto overflow-hidden p-0"
                    align="start"
                  >
                    <Calendar
                      mode="single"
                      selected={date}
                      defaultMonth={date}
                      captionLayout="dropdown"
                      onSelect={(nextDate) => {
                        setDate(nextDate)
                        setDateOpen(false)
                      }}
                    />
                  </PopoverContent>
                </Popover>
                <FieldDescription id="join-date-description">
                  Required. You must be old enough to use the app.
                </FieldDescription>
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="join-country">Country</FieldLabel>
              <Select
                name="country"
                items={countryOptions}
                value={country}
                onValueChange={value => {
                  if (value) setCountry(value)
                }}
              >
                <SelectTrigger id="join-country" className="w-full">
                  <SelectValue placeholder="Select your country" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {countryOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldDescription>
                Shown on your public profile by default.
              </FieldDescription>
            </Field>

            <Field orientation="horizontal">
              <Checkbox
                id="join-terms"
                checked={acceptedTerms}
                onCheckedChange={setAcceptedTerms}
              />
              <Label
                htmlFor="join-terms"
                className="block text-sm leading-6 font-normal text-muted-foreground"
              >
                I agree to the{" "}
                <Link
                  to="/terms"
                  className="text-foreground underline underline-offset-4 hover:text-primary"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  to="/privacy"
                  className="text-foreground underline underline-offset-4 hover:text-primary"
                >
                  Privacy Policy
                </Link>
                <span aria-hidden="true">.</span>
              </Label>
            </Field>
          </FieldGroup>
          {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
        </CardContent>

        <CardFooter className="flex-col items-stretch gap-4">
          <Button
            type="button"
            size="lg"
            className="w-full"
            disabled={
              isLoading ||
              !name.trim() ||
              !email.trim() ||
              !username.trim() ||
              !USERNAME_PATTERN.test(username.trim().toLowerCase()) ||
              usernameStatus !== "available" ||
              !password ||
              password.length < 8 ||
              !confirmPassword ||
              passwordMismatch ||
              !date ||
              !country ||
              !acceptedTerms ||
              !EMAIL_PATTERN.test(email.trim())
            }
            onClick={() => void handleJoin()}
          >
            {isLoading ? <Spinner /> : null}
            Join Plunt <ArrowRightIcon />
          </Button>
          <CardDescription className="text-center">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-foreground underline underline-offset-4 hover:text-primary"
            >
              Sign in
            </Link>
          </CardDescription>
        </CardFooter>
      </Card>
    </AuthShell>
  )
}
