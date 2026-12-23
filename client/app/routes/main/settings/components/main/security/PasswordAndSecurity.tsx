import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldTitle,
} from "~/components/ui/field"
import { useSettingsSection } from "~/hooks/use-settings-section"
import { formatRelativeDate } from "~/lib/format"
import ActiveSessionsDialog from "./ActiveSessionsDialog"
import ResetPasswordDialog from "./ResetPasswordDialog"

export default function PasswordAndSecurity() {
  const { data } = useSettingsSection("security")
  const lastChanged = data?.passwordLastChange
    ? formatRelativeDate(data.passwordLastChange)
    : "Unknown"

  return (
    <Card className="w-full shadow-none">
      <CardHeader>
        <CardTitle>Password and security</CardTitle>
      </CardHeader>
      <CardContent>
        <Field orientation="horizontal" className="mb-6 max-w-lg">
          <FieldContent>
            <FieldTitle>Password</FieldTitle>
            <FieldDescription>Last changed {lastChanged}</FieldDescription>
          </FieldContent>
          <ResetPasswordDialog />
        </Field>

        <Field orientation="horizontal" className="max-w-lg">
          <FieldContent>
            <FieldTitle>Active sessions</FieldTitle>
            <FieldDescription>
              See and manage devices currently logged into your account.
            </FieldDescription>
          </FieldContent>
          <ActiveSessionsDialog />
        </Field>
      </CardContent>
    </Card>
  )
}
