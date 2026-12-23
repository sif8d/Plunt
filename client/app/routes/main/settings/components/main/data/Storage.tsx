import { InboxIcon } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { Field } from "~/components/ui/field"
import { Progress } from "~/components/ui/progress"
import { useSettingsSection } from "~/hooks/use-settings-section"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "../../../../../../components/ui/item"

export default function Storage() {
  const { data } = useSettingsSection("data")
  const full = data?.storageAndData.fullStorage ?? 0
  const used = data?.storageAndData.usedStorage ?? 0
  const percent = full > 0 ? Math.min(100, Math.round((used / full) * 100)) : 0
  const usedMb = Math.round(used / 1_000_000)
  const fullMb = Math.round(full / 1_000_000)

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Storage and data</CardTitle>
      </CardHeader>
      <CardContent>
        <Field orientation="horizontal">
          <Item variant="outline">
            <ItemContent>
              <ItemTitle>
                <ItemMedia variant="icon">
                  <InboxIcon />
                </ItemMedia>
                Storage usage
              </ItemTitle>
              <Progress value={percent} className="w-full" />
              <ItemDescription>
                {usedMb} MB of {fullMb} MB used
              </ItemDescription>
            </ItemContent>
          </Item>
        </Field>
      </CardContent>
    </Card>
  )
}
