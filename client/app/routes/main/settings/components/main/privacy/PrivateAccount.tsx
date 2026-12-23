import { Card, CardHeader } from "~/components/ui/card"
import { FieldDescription, FieldTitle } from "~/components/ui/field"
import { Switch } from "~/components/ui/switch"
import { useSettingsSection } from "~/hooks/use-settings-section"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError } from "~/lib/toast"

export default function PrivateAccount() {
  const { data, updateSection } = useSettingsSection("privacyAndVisibility")

  async function toggle(privateAccount: boolean) {
    try {
      await updateSection({ privateAccount })
    } catch (error) {
      toastError({
        title: "Could not update privacy settings",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Card className="w-full shadow-none">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <FieldTitle className="font-heading text-base font-medium">
            Private account
          </FieldTitle>
          <FieldDescription>
            Only people you approve can see your posts and profile.
          </FieldDescription>
        </div>
        <Switch
          id="private-account"
          name="private-account"
          checked={data?.privateAccount ?? false}
          onCheckedChange={checked => void toggle(checked)}
        />
      </CardHeader>
    </Card>
  )
}
