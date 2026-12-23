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

export default function YourInformation() {
  const { data, updateSection } = useSettingsSection("privacyAndVisibility")
  const info = data?.yourInformation

  async function toggle(key: "hideAge" | "hideGender", value: boolean) {
    try {
      await updateSection({ yourInformation: { [key]: value } })
    } catch (error) {
      toastError({
        title: "Could not update privacy settings",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Card className="w-full shadow-none">
      <CardHeader>
        <CardTitle>Your information</CardTitle>
      </CardHeader>
      <CardContent>
        <Field orientation="horizontal" className="mb-6 max-w-lg">
          <FieldContent>
            <FieldTitle>Hide age</FieldTitle>
            <FieldDescription>Hide your age from your public profile.</FieldDescription>
          </FieldContent>
          <Switch
            id="hide-age"
            name="hide-age"
            checked={info?.hideAge ?? false}
            disabled={Boolean(data?.privateAccount)}
            onCheckedChange={checked => void toggle("hideAge", checked)}
          />
        </Field>
        <Field orientation="horizontal" className="max-w-lg">
          <FieldContent>
            <FieldTitle>Hide gender</FieldTitle>
            <FieldDescription>Hide your gender from your public profile.</FieldDescription>
          </FieldContent>
          <Switch
            id="hide-gender"
            name="hide-gender"
            checked={info?.hideGender ?? false}
            disabled={Boolean(data?.privateAccount)}
            onCheckedChange={checked => void toggle("hideGender", checked)}
          />
        </Field>
      </CardContent>
    </Card>
  )
}
