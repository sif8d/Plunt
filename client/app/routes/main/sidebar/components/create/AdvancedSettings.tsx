import { CheckIcon, ChevronDownIcon } from "lucide-react"

import { Button } from "~/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "~/components/ui/field"
import { Switch } from "~/components/ui/switch"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../../../../components/ui/accordion"

type Visibility = "public" | "followers" | "private"

const visibilityOptions: { value: Visibility; label: string }[] = [
  { value: "public", label: "Public" },
  { value: "followers", label: "Followers" },
  { value: "private", label: "Private" },
]

export default function AdvancedSettings({
  visibility,
  onVisibilityChange,
  commentsEnabled,
  onCommentsEnabledChange,
  savingEnabled,
  onSavingEnabledChange,
}: {
  visibility: Visibility
  onVisibilityChange: (value: Visibility) => void
  commentsEnabled: boolean
  onCommentsEnabledChange: (value: boolean) => void
  savingEnabled: boolean
  onSavingEnabledChange: (value: boolean) => void
}) {
  return (
    <Accordion
      className="max-w-lg rounded-none border-0"
      defaultValue={["advanced"]}
    >
      <AccordionItem className="rounded-none" value="advanced">
        <AccordionTrigger className="bg-transparent px-0 pt-0">
          Advanced
        </AccordionTrigger>
        <AccordionContent className="mx-0 bg-transparent px-0">
          <Field
            orientation="horizontal"
            className="mx-0 mb-4 max-w-lg bg-transparent p-0"
          >
            <FieldContent>
              <FieldLabel htmlFor="post-visibility">Visibility</FieldLabel>
              <FieldDescription>
                Choose who can see this post.
              </FieldDescription>
            </FieldContent>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button
                  id="post-visibility"
                  type="button"
                  variant="outline"
                  className="w-44 justify-between font-normal"
                >
                  {visibilityOptions.find(
                    option => option.value === visibility
                  )?.label ?? "Public"}
                  <ChevronDownIcon className="text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-44" align="end">
                <DropdownMenuGroup>
                  {visibilityOptions.map(option => (
                    <DropdownMenuItem
                      key={option.value}
                      onClick={() => onVisibilityChange(option.value)}
                    >
                      {option.label}
                      {visibility === option.value && (
                        <CheckIcon className="ms-auto size-4" />
                      )}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </Field>

          <Field orientation="horizontal" className="mb-4 max-w-lg">
            <FieldContent>
              <FieldLabel htmlFor="disable-comments">
                Disable comments
              </FieldLabel>
              <FieldDescription>
                People won't be able to comment on this post.
              </FieldDescription>
            </FieldContent>
            <Switch
              id="disable-comments"
              checked={!commentsEnabled}
              onCheckedChange={checked => onCommentsEnabledChange(!checked)}
            />
          </Field>

          <Field orientation="horizontal" className="max-w-lg">
            <FieldContent>
              <FieldLabel htmlFor="disable-saving">Disable saving</FieldLabel>
              <FieldDescription>
                People won't be able to save this post.
              </FieldDescription>
            </FieldContent>
            <Switch
              id="disable-saving"
              checked={!savingEnabled}
              onCheckedChange={checked => onSavingEnabledChange(!checked)}
            />
          </Field>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
