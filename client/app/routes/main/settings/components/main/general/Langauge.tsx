import { ChevronDownIcon } from "lucide-react"

import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldTitle,
} from "~/components/ui/field"
import { useSettingsSection } from "~/hooks/use-settings-section"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError } from "~/lib/toast"

const languageItems = [
  { value: "system", label: "Default" },
  { value: "ar", label: "العربية" },
  { value: "en", label: "English" },
  { value: "zh", label: "中文" },
  { value: "hi", label: "हिन्दी" },
  { value: "es", label: "Español" },
  { value: "fr", label: "Français" },
  { value: "pt", label: "Português" },
  { value: "ru", label: "Русский" },
  { value: "de", label: "Deutsch" },
]

export default function Language() {
  const { data, updateSection } = useSettingsSection("general")
  const language = data?.language ?? "system"
  const selectedLabel =
    languageItems.find(item => item.value === language)?.label ?? "Default"

  async function handleLanguageChange(value: string) {
    try {
      await updateSection({ language: value })
    } catch (error) {
      toastError({
        title: "Could not update language",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Language</CardTitle>
      </CardHeader>
      <CardContent>
        <Field orientation="horizontal" className="max-w-lg">
          <FieldContent>
            <FieldTitle>App language</FieldTitle>
            <FieldDescription>
              Choose the language used in the app interface.
            </FieldDescription>
          </FieldContent>
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="outline" id="app-language">
                {selectedLabel}
                <ChevronDownIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <div className="w-full overflow-hidden">
                <div className="h-64 scroll-fade scrollbar-none overflow-y-scroll">
                  <div className="flex h-full flex-col gap-1">
                    <DropdownMenuGroup>
                      <DropdownMenuRadioGroup
                        value={language}
                        onValueChange={value =>
                          void handleLanguageChange(value)
                        }
                      >
                        {languageItems.map(item => (
                          <DropdownMenuRadioItem
                            key={item.value}
                            value={item.value}
                          >
                            {item.label}
                          </DropdownMenuRadioItem>
                        ))}
                      </DropdownMenuRadioGroup>
                    </DropdownMenuGroup>
                  </div>
                </div>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </Field>
      </CardContent>
    </Card>
  )
}
