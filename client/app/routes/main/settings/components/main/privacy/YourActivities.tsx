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

export default function YourActivities() {
  const { data, updateSection } = useSettingsSection("privacyAndVisibility")
  const activity = data?.yourActivity

  async function toggle(
    key: "hideFollowers" | "hideFollowings",
    value: boolean
  ) {
    try {
      await updateSection({ yourActivity: { [key]: value } })
    } catch (error) {
      toastError({
        title: "Could not update privacy settings",
        description: getApiErrorMessage(error),
      })
    }
  }

  const items = [
    {
      id: "hide-followers",
      key: "hideFollowers" as const,
      title: "Hide followers",
      description: "Hide your follower list from other people.",
    },
    {
      id: "hide-followings",
      key: "hideFollowings" as const,
      title: "Hide following list",
      description: "Hide who you follow from other people.",
    },
  ]

  return (
    <Card className="w-full shadow-none">
      <CardHeader>
        <CardTitle>Your activity</CardTitle>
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
              checked={activity?.[item.key] ?? false}
              disabled={Boolean(data?.privateAccount)}
              onCheckedChange={checked => void toggle(item.key, checked)}
            />
          </Field>
        ))}
      </CardContent>
    </Card>
  )
}
