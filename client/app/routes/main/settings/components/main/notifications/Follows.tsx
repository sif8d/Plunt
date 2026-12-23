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

export default function Follows() {
  const { data, updateSection } = useSettingsSection("notifications")
  const followerActivity = data?.followerActivity

  async function toggle(
    key: keyof NonNullable<typeof followerActivity>,
    value: boolean
  ) {
    try {
      await updateSection({ followerActivity: { [key]: value } })
    } catch (error) {
      toastError({
        title: "Could not update notification settings",
        description: getApiErrorMessage(error),
      })
    }
  }

  const items: {
    id: string
    key: keyof NonNullable<typeof followerActivity>
    title: string
    description: string
  }[] = [
    {
      id: "new-follower",
      key: "newFollowers",
      title: "New follower",
      description: "Get notified when someone starts following you.",
    },
    {
      id: "unfollowings",
      key: "unfollows",
      title: "Unfollows",
      description: "Get notified when someone stops following you.",
    },
    {
      id: "request-confirmations",
      key: "followRequestConfirmation",
      title: "Follow request confirmations",
      description: "Get notified when someone accepts your follow request.",
    },
  ]

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Follower activity</CardTitle>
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
              checked={followerActivity?.[item.key] ?? true}
              onCheckedChange={checked =>
                void toggle(item.key, checked)
              }
            />
          </Field>
        ))}
      </CardContent>
    </Card>
  )
}
