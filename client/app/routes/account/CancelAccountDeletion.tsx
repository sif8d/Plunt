import { Trash2Icon } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router"

import { useCancelDeletionMutation } from "~/api/users"
import { Button } from "~/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "~/components/ui/empty"
import { Spinner } from "~/components/ui/spinner"
import { SuccessScreen } from "~/components/ui/success-screen"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"

export default function CancelAccountDeletion() {
  const navigate = useNavigate()
  const [cancelled, setCancelled] = useState(false)
  const [cancelDeletion, { isLoading }] = useCancelDeletionMutation()

  async function handleCancel() {
    try {
      await cancelDeletion().unwrap()
      setCancelled(true)
      toastSuccess({ title: "Deletion request canceled" })
    } catch (error) {
      toastError({
        title: "Could not cancel deletion",
        description: getApiErrorMessage(error),
      })
    }
  }

  if (cancelled) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-10 sm:px-6">
        <div className="w-full max-w-lg">
          <SuccessScreen
            title="Deletion request canceled"
            description="Your account will remain active and your content is safe."
            continueLabel="Continue to Plunt"
            onContinue={() => navigate("/")}
          />
        </div>
      </main>
    )
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-10 sm:px-6">
      <Empty className="bg-transparent">
        <EmptyHeader>
          <EmptyMedia
            variant="icon"
            className="size-14 bg-amber-500/10 text-amber-600 dark:text-amber-400"
          >
            <Trash2Icon className="size-7" />
          </EmptyMedia>
          <EmptyTitle>Account scheduled for deletion</EmptyTitle>
          <EmptyDescription>
            Your account is scheduled for permanent deletion within 48 hours.
            Until then, you can cancel the request and keep your account, posts,
            and profile.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button
            type="button"
            disabled={isLoading}
            onClick={() => void handleCancel()}
          >
            {isLoading ? <Spinner /> : null}
            Cancel deletion request
          </Button>
        </EmptyContent>
      </Empty>
    </main>
  )
}
