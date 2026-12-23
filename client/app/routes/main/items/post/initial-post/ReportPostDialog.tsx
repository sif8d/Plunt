import { ChevronDownIcon } from "lucide-react"
import { useState } from "react"

import { useReportPostMutation } from "~/api/posts"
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
import { Field, FieldDescription, FieldLabel } from "~/components/ui/field"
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

type ReportPostDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  postId?: string | null
}

export default function ReportPostDialog({
  open,
  onOpenChange,
  postId,
}: ReportPostDialogProps) {
  const [reason, setReason] = useState<ReportChatReason | "">("")
  const [reportPost, { isLoading }] = useReportPostMutation()

  const selectedReason = reasonOptions.find(option => option.value === reason)

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen)
    if (!nextOpen) setReason("")
  }

  async function handleReport() {
    if (!postId || !reason) return

    try {
      await reportPost({
        postId,
        body: { reason: reason as Exclude<ReportChatReason, ""> },
      }).unwrap()
      toastSuccess({
        title: "Post reported",
        description: "Our moderation team will review this post.",
      })
      handleOpenChange(false)
    } catch (error) {
      toastError({
        title: "Could not report post",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Report post</DialogTitle>
          <DialogDescription>
            Tell us why this post should be reviewed.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <Field>
            <FieldLabel htmlFor="report-chat-reason">Reason</FieldLabel>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button
                  variant="outline"
                  id="report-chat-reason"
                  type="button"
                  className="w-full justify-between font-normal"
                  aria-describedby="report-chat-reason-description"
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
            <FieldDescription id="report-chat-reason-description">
              Choose the reason that best describes the problem.
            </FieldDescription>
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
            disabled={!reason || !postId || isLoading}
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
