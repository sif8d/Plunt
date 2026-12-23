import { ChevronDownIcon } from "lucide-react"
import { useState } from "react"

import { useDeleteChatMutation, useReportChatMutation } from "~/api/chat"
import { Button } from "~/components/ui/button"
import { Checkbox } from "~/components/ui/checkbox"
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
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "~/components/ui/field"
import { Spinner } from "~/components/ui/spinner"
import { selectSelectedId } from "~/features/selection/selectors"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"
import { useAppSelector } from "~/store/hooks"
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

type ReportChatDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function ReportChatDialog({
  open,
  onOpenChange,
}: ReportChatDialogProps) {
  const chatId = useAppSelector(state => selectSelectedId(state, "chat"))
  const [reason, setReason] = useState<ReportChatReason | "">("")
  const [deleteChatChecked, setDeleteChatChecked] = useState(false)
  const [reportChat, { isLoading: reporting }] = useReportChatMutation()
  const [deleteChat, { isLoading: deleting }] = useDeleteChatMutation()
  const busy = reporting || deleting

  const selectedReason = reasonOptions.find(option => option.value === reason)

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen)
    if (!nextOpen) {
      setReason("")
      setDeleteChatChecked(false)
    }
  }

  async function handleReport() {
    if (!chatId || !reason) return

    try {
      await reportChat({
        chatId,
        body: { reason: reason as Exclude<ReportChatReason, ""> },
      }).unwrap()
      if (deleteChatChecked) {
        await deleteChat(chatId).unwrap()
      }
      toastSuccess({
        title: "Chat reported",
        description: "Our moderation team will review this chat.",
      })
      handleOpenChange(false)
    } catch (error) {
      toastError({
        title: "Could not report chat",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Report chat</DialogTitle>
          <DialogDescription>
            Tell us why this chat should be reviewed.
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

          <Field orientation="horizontal">
            <Checkbox
              id="report-chat-delete"
              checked={deleteChatChecked}
              onCheckedChange={value => setDeleteChatChecked(Boolean(value))}
            />
            <FieldContent>
              <FieldLabel htmlFor="report-chat-delete">
                Delete this chat
              </FieldLabel>
              <FieldDescription>
                Also remove the chat from both inboxes when submitting.
              </FieldDescription>
            </FieldContent>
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
            disabled={!reason || !chatId || busy}
            onClick={() => void handleReport()}
          >
            {busy ? <Spinner /> : null}
            Report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
