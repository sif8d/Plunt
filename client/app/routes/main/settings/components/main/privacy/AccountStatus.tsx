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

export default function AccountStatus() {
  const { data, updateSection } = useSettingsSection("privacyAndVisibility")
  const status = data?.accountStatus

  async function toggle(
    key: "hideAccountCreationDate" | "hideAccountLocation" | "hideFormerUsernames",
    value: boolean
  ) {
    try {
      await updateSection({ accountStatus: { [key]: value } })
    } catch (error) {
      toastError({
        title: "Could not update privacy settings",
        description: getApiErrorMessage(error),
      })
    }
  }

  const items = [
    {
      id: "hide-account-creation-date",
      key: "hideAccountCreationDate" as const,
      title: "Hide account creation date",
      description: "Hide the date your account was created from your public profile.",
    },
    {
      id: "hide-account-location",
      key: "hideAccountLocation" as const,
      title: "Hide account location",
      description: "Keep your profile location hidden from other people.",
    },
    {
      id: "hide-username-changes-number",
      key: "hideFormerUsernames" as const,
      title: "Hide username history",
      description: "Hide how many times you've changed your username.",
    },
  ]

  return (
    <Card className="w-full shadow-none">
      <CardHeader>
        <CardTitle>Account status</CardTitle>
      </CardHeader>
      <CardContent>
        {items.map((item, index) => (
          <Field
            key={item.id}
            orientation="horizontal"
            className={index === items.length - 1 ? "max-w-lg" : "mb-6 max-w-lg"}
          >
            <FieldContent>
              <FieldTitle>{item.title}</FieldTitle>
              <FieldDescription>{item.description}</FieldDescription>
            </FieldContent>
            <Switch
              id={item.id}
              name={item.id}
              checked={status?.[item.key] ?? false}
              disabled={Boolean(data?.privateAccount)}
              onCheckedChange={checked => void toggle(item.key, checked)}
            />
          </Field>
        ))}
      </CardContent>
    </Card>
  )
}
