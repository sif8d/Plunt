import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldTitle,
} from "~/components/ui/field"
import DeactivateAccountDialog from "./DeactivateAccountDialog"
import DeleteAccountDialog from "./DeleteAccountDialog"

export default function AccountControl() {
  return (
    <Card className="w-full shadow-none">
      <CardHeader>
        <CardTitle>Account control</CardTitle>
      </CardHeader>
      <CardContent>
        <Field orientation="horizontal" className="mb-6 max-w-lg">
          <FieldContent>
            <FieldTitle>Deactivate account</FieldTitle>
            <FieldDescription>
              Temporarily hide your profile and content whenever you want.
            </FieldDescription>
          </FieldContent>
          <DeactivateAccountDialog />
        </Field>

        <Field orientation="horizontal" className="max-w-lg">
          <FieldContent>
            <FieldTitle>Delete account</FieldTitle>
            <FieldDescription>
              Permanently remove your account and all data.
            </FieldDescription>
          </FieldContent>
          <DeleteAccountDialog />
        </Field>
      </CardContent>
    </Card>
  )
}
