import { ChevronDownIcon } from "lucide-react"
import { useState } from "react"

import { useReportTagMutation } from "~/api/tags"
import { Button } from "~/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"
import { Field, FieldLabel } from "~/components/ui/field"
import { Spinner } from "~/components/ui/spinner"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"
import type { ReportChatReason, SelectOption } from "~/types"

const reasonOptions: SelectOption<ReportChatReason>[] = [
  { value: "spam", label: "Spam or misleading content" },
  { value: "harassment", label: "Harassment or bullying" },
  { value: "hate-speech", label: "Hate speech" },
  { value: "scam", label: "Scam or fraud" },
  { value: "inappropriate-content", label: "Inappropriate content" },
  { value: "impersonation", label: "Impersonation" },
  { value: "other", label: "Other" },
]

export function ReportHashtagDialog({
  open,
  onOpenChange,
  tagName,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  tagName: string
}) {
  const [reason, setReason] = useState<ReportChatReason | "">("")
  const [reportTag, { isLoading }] = useReportTagMutation()
  const selectedReason = reasonOptions.find(option => option.value === reason)

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen)
    if (!nextOpen) setReason("")
  }

  async function handleReport() {
    if (!tagName || !reason) return
    try {
      await reportTag({
        name: tagName,
        body: { reason: reason as Exclude<ReportChatReason, ""> },
      }).unwrap()
      toastSuccess({
        title: "Hashtag reported",
        description: "Our moderation team will review this hashtag.",
      })
      handleOpenChange(false)
    } catch (error) {
      toastError({
        title: "Could not report hashtag",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Report hashtag</DialogTitle>
          <DialogDescription>
            Tell us why this hashtag should be reviewed.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <Field>
            <FieldLabel htmlFor="report-hashtag-reason">Reason</FieldLabel>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button
                  variant="outline"
                  id="report-hashtag-reason"
                  type="button"
                  className="w-full justify-between font-normal"
                >
                  {selectedReason?.label ?? "Select a reason"}
                  <ChevronDownIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-72">
                <DropdownMenuGroup>
                  <DropdownMenuRadioGroup
                    value={reason}
                    onValueChange={nextValue =>
                      setReason(nextValue as ReportChatReason)
                    }
                  >
                    {reasonOptions.map(option => (
                      <DropdownMenuRadioItem
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </Field>
        </div>

        <DialogFooter>
          <DialogClose>
            <Button variant="outline" type="button">
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="button"
            disabled={!reason || !tagName || isLoading}
            onClick={() => void handleReport()}
          >
            {isLoading ? <Spinner /> : null}
            Report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
