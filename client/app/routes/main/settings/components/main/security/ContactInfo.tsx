import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldTitle,
} from "~/components/ui/field"
import { useAppSelector } from "~/store/hooks"
import ChangeEmailDialog from "./ChangeEmailDialog"

export default function ContactInfo() {
  const email = useAppSelector(state => state.auth.user?.email ?? "")

  return (
    <Card className="w-full shadow-none">
      <CardHeader>
        <CardTitle>Contact information</CardTitle>
      </CardHeader>
      <CardContent>
        <Field orientation="horizontal" className="max-w-lg">
          <FieldContent>
            <FieldTitle>Email address</FieldTitle>
            <FieldDescription>
              {email || "No email"} · used for sign-in and recovery
            </FieldDescription>
          </FieldContent>
          <ChangeEmailDialog />
        </Field>
      </CardContent>
    </Card>
  )
}
