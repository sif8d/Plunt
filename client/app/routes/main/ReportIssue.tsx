import { useState } from "react"

import { AsyncButton } from "~/components/ui/async-button"
import { Button } from "~/components/ui/button"
import { useDialog } from "~/hooks/use-dialog"
import { toastSuccess } from "~/lib/toast"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog"
import { Field, FieldDescription } from "~/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from "~/components/ui/input-group"
import { Label } from "~/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"

const categoryOptions = [
  { value: "spam", label: "Spam or misleading content" },
  { value: "harassment", label: "Harassment or bullying" },
  { value: "hate-speech", label: "Hate speech" },
  { value: "inappropriate-content", label: "Inappropriate content" },
] as const

export default function ReportIssue() {
  const dialog = useDialog("reportIssue")
  const [category, setCategory] = useState("")
  const [description, setDescription] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const categoryInvalid = submitted && !category
  const descriptionInvalid = submitted && !description.trim()

  function handleOpenChange(nextOpen: boolean) {
    dialog.setOpen(nextOpen)

    if (!nextOpen) {
      setCategory("")
      setDescription("")
      setSubmitted(false)
    }
  }

  return (
    <Dialog open={dialog.isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Report an issue</DialogTitle>
          <DialogDescription>
            Let us know what went wrong so we can review it.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <Field data-invalid={categoryInvalid || undefined}>
            <Label htmlFor="report-category">Category</Label>
            <Select
              items={categoryOptions}
              value={category}
              onValueChange={(value) => setCategory(value ?? "")}
            >
              <SelectTrigger
                id="report-category"
                className="w-full"
                aria-invalid={categoryInvalid || undefined}
                aria-describedby="report-category-description"
              >
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldDescription
              id="report-category-description"
              error={categoryInvalid ? "Choose a category." : undefined}
            >
              Choose the option that best matches the issue.
            </FieldDescription>
          </Field>

          <Field
            className="flex flex-col gap-2"
            data-invalid={descriptionInvalid || undefined}
          >
            <Label htmlFor="report-description">Description</Label>
            <InputGroup>
              <InputGroupTextarea
                id="report-description"
                placeholder="Describe the issue..."
                rows={5}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                aria-invalid={descriptionInvalid || undefined}
                aria-describedby="report-description-description"
                required
                className="max-h-64 min-h-24 scrollbar-thin scrollbar-thumb-border scrollbar-gutter-both pl-0"
              />
              <InputGroupAddon align="block-end">
                <InputGroupText className="ml-auto">2/300</InputGroupText>
              </InputGroupAddon>
            </InputGroup>
            <FieldDescription
              id="report-description-description"
              error={
                descriptionInvalid
                  ? "Describe the issue before submitting."
                  : undefined
              }
            >
              Include what happened and any details that can help us review it.
            </FieldDescription>
          </Field>
        </div>

        <DialogFooter>
          <DialogClose>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </DialogClose>
          <AsyncButton
            type="button"
            disabled={!category || !description.trim()}
            onClick={(event) => {
              setSubmitted(true)

              if (!category || !description.trim()) {
                event.preventDefault()
                return
              }

              toastSuccess({
                title: "Report submitted",
                description: "Thanks for helping keep Plunt safe.",
              })
              handleOpenChange(false)
            }}
          >
            Submit
          </AsyncButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
