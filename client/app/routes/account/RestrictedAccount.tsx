import { ShieldXIcon } from "lucide-react"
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

export default function RestrictedAccount() {
  const navigate = useNavigate()

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-10 sm:px-6">
      <Empty className="bg-transparent">
        <EmptyHeader>
          <EmptyMedia
            variant="icon"
            className="size-14 bg-destructive/10 text-destructive"
          >
            <ShieldXIcon className="size-7" />
          </EmptyMedia>
          <EmptyTitle>Account unavailable</EmptyTitle>
          <EmptyDescription>
            This account is currently restricted and cannot access Plunt. If
            you believe this is a mistake, contact support with your username
            and we’ll review it.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button type="button" onClick={() => navigate("/")}>
            Back
          </Button>
        </EmptyContent>
      </Empty>
    </main>
  )
}
