import { useEffect, useState } from "react"
import { Link } from "react-router"

import { Button } from "~/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog"
import { Switch } from "~/components/ui/switch"
import { useDialog } from "~/hooks/use-dialog"
import { useSettingsSection } from "~/hooks/use-settings-section"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"

export default function CookieSettingsDialog() {
  const dialog = useDialog("cookieSettings")
  const { data, updateSection, isUpdating } = useSettingsSection("data")
  const savedPreference = data?.cookies ?? "accept_all"
  const [performanceCookies, setPerformanceCookies] = useState(
    savedPreference !== "necessary_only"
  )

  useEffect(() => {
    if (dialog.isOpen) {
      setPerformanceCookies(savedPreference !== "necessary_only")
    }
  }, [dialog.isOpen, savedPreference])

  async function handleSave(cookies: "necessary_only" | "accept_all") {
    try {
      await updateSection({ cookies })
      toastSuccess({ title: "Cookie preferences saved" })
      dialog.close()
    } catch (error) {
      toastError({
        title: "Could not save cookie preferences",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Dialog open={dialog.isOpen} onOpenChange={dialog.setOpen}>
      <DialogTrigger>
        <Button variant="outline" id="cookie-settings" type="button">
          Manage
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Cookie settings</DialogTitle>
          <DialogDescription>
            Essential cookies are required for the site to work and cannot be
            turned off. Choose whether optional performance cookies are allowed.
            See our{" "}
            <Link to="/privacy" className="underline underline-offset-4">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link to="/terms" className="underline underline-offset-4">
              Terms of Service
            </Link>
            .
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between rounded-lg border p-4">
          <div>
            <p className="text-sm font-medium">Performance cookies</p>
            <p className="text-xs text-muted-foreground">
              Help us measure performance and improve Plunt.
            </p>
          </div>
          <Switch
            id="performance-cookies"
            name="performance-cookies"
            aria-label="Allow performance cookies"
            checked={performanceCookies}
            onCheckedChange={setPerformanceCookies}
          />
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            type="button"
            disabled={isUpdating}
            onClick={() => void handleSave("necessary_only")}
          >
            Reject all
          </Button>
          <Button
            variant="outline"
            type="button"
            disabled={isUpdating}
            onClick={() => void handleSave("accept_all")}
          >
            Accept all
          </Button>
          <Button
            type="button"
            disabled={isUpdating}
            onClick={() =>
              void handleSave(
                performanceCookies ? "accept_all" : "necessary_only"
              )
            }
          >
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
