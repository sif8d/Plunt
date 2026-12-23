import { Link } from "react-router"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldTitle,
} from "~/components/ui/field"

export default function MuteAndBlock() {
  return (
    <Card className="w-full shadow-none">
      <CardHeader>
        <CardTitle>Muted and blocked accounts</CardTitle>
      </CardHeader>
      <CardContent>
        <Field orientation="horizontal" className="mb-6 max-w-lg">
          <FieldContent>
            <FieldTitle>Muted accounts</FieldTitle>
            <FieldDescription>
              Review and manage people you've muted.
            </FieldDescription>
          </FieldContent>
          <Button
            variant="outline"
            id="muted-accounts"
            render={<Link to="/muted" />}
          >
            Manage
          </Button>
        </Field>
        <Field orientation="horizontal" className="max-w-lg">
          <FieldContent>
            <FieldTitle>Blocked accounts</FieldTitle>
            <FieldDescription>
              Review and manage people you've blocked.
            </FieldDescription>
          </FieldContent>
          <Button
            variant="outline"
            id="blocked-accounts"
            render={<Link to="/blocked" />}
          >
            Manage
          </Button>
        </Field>
      </CardContent>
    </Card>
  )
}
