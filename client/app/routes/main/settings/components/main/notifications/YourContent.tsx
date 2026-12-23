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

export default function YourContent() {
  const { data, updateSection } = useSettingsSection("notifications")
  const yourContent = data?.yourContent

  async function toggle(key: keyof NonNullable<typeof yourContent>, value: boolean) {
    try {
      await updateSection({ yourContent: { [key]: value } })
    } catch (error) {
      toastError({
        title: "Could not update notification settings",
        description: getApiErrorMessage(error),
      })
    }
  }

  const items: {
    id: string
    key: keyof NonNullable<typeof yourContent>
    title: string
    description: string
  }[] = [
    {
      id: "notifications-likes",
      key: "postLikes",
      title: "Post likes",
      description: "Get notified when someone likes your posts.",
    },
    {
      id: "notifications-dislikes",
      key: "postDislikes",
      title: "Post dislikes",
      description: "Get notified when someone dislikes your posts.",
    },
    {
      id: "notifications-comments",
      key: "postComments",
      title: "Post comments",
      description: "Get notified when someone comments on your posts.",
    },
    {
      id: "notifications-saves",
      key: "postSaves",
      title: "Post saves",
      description: "Get notified when someone saves your posts.",
    },
  ]

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Your content</CardTitle>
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
              checked={yourContent?.[item.key] ?? true}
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
