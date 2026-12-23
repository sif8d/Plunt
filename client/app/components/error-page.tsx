import { ArrowLeftIcon, MailIcon, TriangleAlertIcon } from "lucide-react"

import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"

type ErrorPageProps = {
  title: string
  description: string
  embedded?: boolean
}

export function ErrorPage({
  title,
  description,
  embedded = false,
}: ErrorPageProps) {
  return (
    <div
      role={embedded ? undefined : "main"}
      aria-labelledby="error-page-title"
      className={
        embedded
          ? "flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-10 sm:px-6"
          : "flex min-h-screen items-center justify-center px-4 py-10 sm:px-6"
      }
    >
      <Card className="w-full max-w-2xl bg-transparent ring-0">
        <CardHeader>
          <Badge variant="secondary" className="w-fit">
            <TriangleAlertIcon /> {title === "Page not found" ? "404" : "Error"}
          </Badge>
          <CardTitle
            id="error-page-title"
            role="heading"
            aria-level={1}
            className="font-heading text-3xl font-semibold tracking-tight"
          >
            {title}
          </CardTitle>
          <CardDescription className="text-base leading-7">
            {description}
          </CardDescription>
        </CardHeader>

        <CardFooter className="flex-wrap gap-2">
          <Button variant="ghost" onClick={() => window.history.back()}>
            <ArrowLeftIcon /> Go back
          </Button>
          <Button
            variant="outline"
            render={<a href="mailto:support@plunt.app" />}
            nativeButton={false}
            className="ml-auto"
          >
            <MailIcon /> Contact support
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
