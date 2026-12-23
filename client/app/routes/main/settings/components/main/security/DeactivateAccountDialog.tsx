import { ChevronDownIcon } from "lucide-react"
import { useState } from "react"

import { useDeactivateAccountMutation } from "~/api/users"
import { Button } from "~/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
  FieldDescription,
  FieldGroup,
  FieldTitle,
} from "~/components/ui/field"
import { Spinner } from "~/components/ui/spinner"
import { useDialog } from "~/hooks/use-dialog"
import { getApiErrorMessage } from "~/lib/api-error"
import { clearStoredAuth } from "~/lib/auth-storage"
import { saveDeactivationInfo } from "~/lib/deactivation"
import { toastError, toastSuccess } from "~/lib/toast"
import type {
  DeactivateDuration,
  DeactivateReason,
  SettingOption,
} from "~/types"

const durationOptions: SettingOption<DeactivateDuration>[] = [
  { value: "2-days", label: "2 days" },
  { value: "1-week", label: "1 week" },
  { value: "1-month", label: "1 month" },
  { value: "6-months", label: "6 months" },
]

const reasonOptions: SettingOption<DeactivateReason>[] = [
  { value: "taking-a-break", label: "Taking a break" },
  { value: "privacy-concerns", label: "Privacy concerns" },
  { value: "screen-time", label: "Too much time on social media" },
  { value: "mental-health", label: "Mental health" },
  { value: "harassment", label: "Harassment or bullying" },
  { value: "fresh-start", label: "Need a fresh start" },
  { value: "other", label: "Other" },
]

export default function DeactivateAccountDialog() {
  const dialog = useDialog("deactivateAccount")
  const [duration, setDuration] = useState<DeactivateDuration>("2-days")
  const [reason, setReason] = useState<DeactivateReason>("taking-a-break")
  const [deactivateAccount, { isLoading }] = useDeactivateAccountMutation()

  const selectedDuration = durationOptions.find(
    option => option.value === duration
  )!
  const selectedReason = reasonOptions.find(option => option.value === reason)!

  async function handleDeactivate() {
    try {
      const result = await deactivateAccount({ reason, duration }).unwrap()
      saveDeactivationInfo({
        deactivatedAt: result.deactivatedAt,
        duration: result.duration,
        reason,
      })
      toastSuccess({ title: "Account deactivated" })
      dialog.close()
      clearStoredAuth()
      window.location.replace("/account-deactivated")
    } catch (error) {
      toastError({
        title: "Could not deactivate account",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Dialog open={dialog.isOpen} onOpenChange={dialog.setOpen}>
      <DialogTrigger>
        <Button variant="outline" id="deactivate-account" type="button">
          Continue
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Deactivate account</DialogTitle>
          <DialogDescription>
            Temporarily hide your profile and content whenever you want.
          </DialogDescription>
        </DialogHeader>

        <FieldGroup className="gap-5">
          <FieldGroup>
            <FieldTitle>Duration</FieldTitle>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button
                  variant="outline"
                  id="deactivate-duration"
                  type="button"
                  className="w-full justify-between font-normal"
                >
                  {selectedDuration.label}
                  <ChevronDownIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-64">
                <DropdownMenuGroup>
                  <DropdownMenuRadioGroup
                    value={duration}
                    onValueChange={nextValue =>
                      setDuration(nextValue as DeactivateDuration)
                    }
                  >
                    {durationOptions.map(option => (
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
          </FieldGroup>

          <FieldGroup>
            <FieldTitle>Reason</FieldTitle>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button
                  variant="outline"
                  id="deactivate-reason"
                  type="button"
                  className="w-full justify-between font-normal"
                >
                  {selectedReason.label}
                  <ChevronDownIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-64">
                <DropdownMenuGroup>
                  <DropdownMenuRadioGroup
                    value={reason}
                    onValueChange={nextValue =>
                      setReason(nextValue as DeactivateReason)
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
          </FieldGroup>
        </FieldGroup>

        <FieldDescription>
          Your profile and content will be hidden for{" "}
          {selectedDuration.label.toLowerCase()}. You can restore your account
          by logging back in after the period ends.
        </FieldDescription>

        <DialogFooter>
          <DialogClose>
            <Button variant="outline" type="button">
              Cancel
            </Button>
          </DialogClose>
          <Button
            variant="destructive"
            type="button"
            disabled={isLoading}
            onClick={() => void handleDeactivate()}
          >
            {isLoading ? <Spinner /> : null}
            Confirm
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
