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

export default function MessageControle() {
  const { data, updateSection } = useSettingsSection("messages")

  async function toggle(
    key: "activeStatus" | "readReceipts" | "typingIndicator",
    value: boolean
  ) {
    try {
      await updateSection({ [key]: value })
    } catch (error) {
      toastError({
        title: "Could not update message settings",
        description: getApiErrorMessage(error),
      })
    }
  }

  const items = [
    {
      id: "active-status",
      key: "activeStatus" as const,
      title: "Active status",
      description: "Show your green active dot to people you message.",
    },
    {
      id: "read-receipts",
      key: "readReceipts" as const,
      title: "Read receipts",
      description: "Let others know when you've seen their messages.",
    },
    {
      id: "typing-indicator",
      key: "typingIndicator" as const,
      title: "Typing indicator",
      description: "Show others when you're typing a message.",
    },
  ]

  return (
    <Card className="w-full shadow-none">
      <CardHeader>
        <CardTitle>Message controls</CardTitle>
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
              checked={data?.[item.key] ?? true}
              onCheckedChange={checked => void toggle(item.key, checked)}
            />
          </Field>
        ))}
      </CardContent>
    </Card>
  )
}
