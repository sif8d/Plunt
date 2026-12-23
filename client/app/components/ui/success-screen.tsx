import { CheckIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "~/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "~/components/ui/empty"

type SuccessScreenProps = {
  title: string
  description: ReactNode
  continueLabel?: string
  onContinue?: () => void
}

export function SuccessScreen({
  title,
  description,
  continueLabel = "Continue",
  onContinue,
}: SuccessScreenProps) {
  return (
    <Empty className="bg-transparent">
      <EmptyHeader>
        <EmptyMedia
          variant="icon"
          className="size-14 bg-emerald-600/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400"
        >
          <CheckIcon className="size-7" />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {onContinue && (
        <EmptyContent>
          <Button type="button" size="lg" onClick={onContinue}>
            {continueLabel}
          </Button>
        </EmptyContent>
      )}
    </Empty>
  )
}
