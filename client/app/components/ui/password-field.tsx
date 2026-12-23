import { EyeIcon, EyeOffIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "~/components/ui/button"
import { ButtonToolTip } from "~/components/ui/button-tooltip"
import { Field, FieldDescription, FieldLabel } from "~/components/ui/field"
import { Input } from "~/components/ui/input"

type PasswordFieldProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  description?: string
  error?: string
  placeholder?: string
  autoComplete?: string
  required?: boolean
  disabled?: boolean
}

export function PasswordField({
  id,
  label,
  value,
  onChange,
  description,
  error,
  placeholder,
  autoComplete = "current-password",
  required = true,
  disabled,
}: PasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false)
  const descriptionId = `${id}-description`
  const message = error ?? description

  return (
    <Field data-invalid={Boolean(error) || undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Field orientation="horizontal">
        <Input
          id={id}
          name={id}
          type={showPassword ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={message ? descriptionId : undefined}
          required={required}
          disabled={disabled}
        />
        <ButtonToolTip
          content={showPassword ? "Hide password" : "Show password"}
        >
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="shrink-0 text-accent-foreground"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((visible) => !visible)}
          >
            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
          </Button>
        </ButtonToolTip>
      </Field>
      {message && (
        <FieldDescription
          id={descriptionId}
          className={error ? "text-destructive" : undefined}
        >
          {message}
        </FieldDescription>
      )}
    </Field>
  )
}
