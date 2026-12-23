import { MoonIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router"

import { Button } from "~/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "~/components/ui/empty"
import {
  DEACTIVATION_DURATION_LABELS,
  getReactivationDate,
  loadDeactivationInfo,
} from "~/lib/deactivation"

function formatCountdown(milliseconds: number) {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000))
  const days = Math.floor(totalSeconds / 86_400)
  const hours = Math.floor((totalSeconds % 86_400) / 3_600)
  const minutes = Math.floor((totalSeconds % 3_600) / 60)
  const seconds = totalSeconds % 60

  return `${days}d ${hours}h ${minutes}m ${seconds}s`
}

const reactivationFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
})

export default function DeactivatedAccount() {
  const navigate = useNavigate()
  const [info] = useState(() => loadDeactivationInfo())
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const reactivationDate = info ? getReactivationDate(info) : null
  const remaining = reactivationDate
    ? Math.max(0, reactivationDate.getTime() - now)
    : 0

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-10 sm:px-6">
      <Empty className="bg-transparent">
        <EmptyHeader>
          <EmptyMedia
            variant="icon"
            className="size-14 bg-muted text-muted-foreground"
          >
            <MoonIcon className="size-7" />
          </EmptyMedia>
          <EmptyTitle>Your account is deactivated</EmptyTitle>
          <EmptyDescription>
            Your profile is hidden and your content is unavailable while your
            account is deactivated.
            {info && reactivationDate ? (
              <>
                {" "}
                You chose a deactivation period of{" "}
                {DEACTIVATION_DURATION_LABELS[info.duration]}. Your account
                will be automatically reactivated on{" "}
                <time
                  dateTime={reactivationDate.toISOString()}
                  className="font-medium text-foreground"
                >
                  {reactivationFormatter.format(reactivationDate)}
                </time>
                {remaining > 0
                  ? ` (${formatCountdown(remaining)} remaining).`
                  : "."}
              </>
            ) : (
              " Sign in again after your deactivation period ends to restore your account."
            )}
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/login")}
          >
            Back to sign in
          </Button>
        </EmptyContent>
      </Empty>
    </main>
  )
}
