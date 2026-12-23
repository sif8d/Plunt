import { useDispatch } from "react-redux"

import { baseApi } from "~/api/base-api"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldTitle,
} from "~/components/ui/field"
import { toastSuccess } from "~/lib/toast"
import CookieSettingsDialog from "./CookieSettingsDialog"

export default function BrowsingData() {
  const dispatch = useDispatch()

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Browsing data</CardTitle>
      </CardHeader>
      <CardContent>
        <Field orientation="horizontal" className="mb-6">
          <FieldContent>
            <FieldTitle>Cookie settings</FieldTitle>
            <FieldDescription>
              Manage analytics and advertising cookie preferences.
            </FieldDescription>
          </FieldContent>
          <CookieSettingsDialog />
        </Field>

        <Field orientation="horizontal">
          <FieldContent>
            <FieldTitle>Clear cache</FieldTitle>
            <FieldDescription>
              Remove cached files and local app data from this device.
            </FieldDescription>
          </FieldContent>
          <Button
            variant="outline"
            id="clear-cache"
            onClick={() => {
              dispatch(baseApi.util.resetApiState())
              toastSuccess({ title: "Cache cleared" })
            }}
          >
            Clear
          </Button>
        </Field>
      </CardContent>
    </Card>
  )
}
