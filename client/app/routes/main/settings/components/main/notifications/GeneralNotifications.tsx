import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldTitle,
} from "~/components/ui/field"
import { Switch } from "~/components/ui/switch"
import { useSettingsSection } from "~/hooks/use-settings-section"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError } from "~/lib/toast"

export default function GeneralNotifications() {
  const { data, updateSection } = useSettingsSection("notifications")

  async function toggle(enable: boolean) {
    try {
      await updateSection({ enable })
    } catch (error) {
      toastError({
        title: "Could not update notification settings",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>General notifications</CardTitle>
      </CardHeader>
      <CardContent>
        <Field orientation="horizontal" className="max-w-lg">
          <FieldContent>
            <FieldTitle>Enable notifications</FieldTitle>
            <FieldDescription>
              Get notified about activity on your account.
            </FieldDescription>
          </FieldContent>
          <Switch
            id="enable-notifications"
            name="enable-notifications"
            checked={data?.enable ?? true}
            onCheckedChange={checked => void toggle(checked)}
          />
        </Field>
      </CardContent>
    </Card>
  )
}
