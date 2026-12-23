import { ContrastIcon, MoonIcon, SunIcon } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldTitle,
} from "~/components/ui/field"
import { ToggleGroup, ToggleGroupItem } from "~/components/ui/toggle-group"
import { useSettingsSection } from "~/hooks/use-settings-section"
import { getApiErrorMessage } from "~/lib/api-error"
import { applyTheme, storeTheme } from "~/lib/theme"
import { toastError } from "~/lib/toast"

const themeItems = [
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "light", label: "Light", icon: SunIcon },
  { value: "system", label: "System", icon: ContrastIcon },
]

export default function Appearance() {
  const { data, updateSection } = useSettingsSection("general")
  const theme = data?.theme ?? "system"

  async function handleThemeChange(values: string[]) {
    const nextTheme = values[0]
    if (!nextTheme) return
    try {
      await updateSection({ theme: nextTheme })
      if (nextTheme === "dark" || nextTheme === "light" || nextTheme === "system") {
        storeTheme(nextTheme)
        applyTheme(nextTheme)
      }
    } catch (error) {
      toastError({
        title: "Could not update theme",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Appearance</CardTitle>
      </CardHeader>
      <CardContent>
        <Field orientation="vertical" className="max-w-lg">
          <FieldContent>
            <FieldTitle id="theme-label">Theme</FieldTitle>
            <FieldDescription>
              Choose the appearance used across Plunt.
            </FieldDescription>
            <ToggleGroup
              id="theme"
              aria-labelledby="theme-label"
              value={[theme]}
              onValueChange={values => void handleThemeChange(values)}
              variant="outline"
              spacing={2}
              className="grid w-full grid-cols-1 sm:grid-cols-3"
            >
              {themeItems.map(item => (
                <ToggleGroupItem
                  key={item.value}
                  value={item.value}
                  aria-label={item.label}
                  className="flex h-20 flex-col items-center justify-center text-muted-foreground"
                >
                  <item.icon />
                  <span className="text-sm text-muted-foreground">
                    {item.label}
                  </span>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <input type="hidden" name="theme" value={theme} />
          </FieldContent>
        </Field>
      </CardContent>
    </Card>
  )
}
