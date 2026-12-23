import { useGetProfileQuery, useUpdateProfileMutation } from "~/api/users"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldTitle,
} from "~/components/ui/field"
import { useSettingsSection } from "~/hooks/use-settings-section"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"
import CountriesDialog from "./CountriesDialog"

const genderLabels: Record<string, string> = {
  male: "Male",
  female: "Female",
  prefer_not_to_say: "Prefer not to say",
}

export default function PersonalDeaitls() {
  const { data: profileData } = useGetProfileQuery({ page: 1, limit: 1 })
  const { data: settings } = useSettingsSection("general")
  const [updateProfile, { isLoading }] = useUpdateProfileMutation()
  const profile = profileData?.profile
  const country = profile?.country ?? ""

  async function handleCountryChange(nextCountry: string) {
    if (!nextCountry) return
    try {
      await updateProfile({ country: nextCountry }).unwrap()
      toastSuccess({ title: "Country updated" })
    } catch (error) {
      toastError({
        title: "Could not update country",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal details</CardTitle>
      </CardHeader>
      <CardContent>
        <Field orientation="horizontal" className="mb-6 max-w-lg">
          <FieldContent>
            <FieldTitle>Gender</FieldTitle>
            <FieldDescription>
              {genderLabels[profile?.gender ?? ""] ?? "Not set"}
            </FieldDescription>
          </FieldContent>
        </Field>
        <Field orientation="horizontal" className="max-w-lg">
          <FieldContent>
            <FieldTitle>Country</FieldTitle>
            <FieldDescription>
              Choose the country shown on your public profile.
            </FieldDescription>
          </FieldContent>
          <CountriesDialog
            id="country"
            value={country}
            onValueChange={nextCountry => void handleCountryChange(nextCountry)}
            disabled={isLoading}
          />
        </Field>
        <input type="hidden" value={settings?.language ?? ""} readOnly />
      </CardContent>
    </Card>
  )
}
