import { FlagIcon, HashIcon } from "lucide-react"
import { useSearchParams } from "react-router"

import { useGetTagQuery } from "~/api/tags"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { Spinner } from "~/components/ui/spinner"
import { useDialog } from "~/hooks/use-dialog"
import { formatRelativeDate } from "~/lib/format"
import { ReportHashtagDialog } from "./ReportHashtagDialog"
import ScrollContent from "./ScrollContent"

export default function Hashtag() {
  const [searchParams] = useSearchParams()
  const name = searchParams.get("name")?.trim().toLowerCase() ?? ""
  const reportDialog = useDialog("reportHashtag", { hashtagId: name })
  const { data: tag, isLoading } = useGetTagQuery(name, { skip: !name })

  return (
    <div className="flex h-full w-full items-center overflow-hidden">
      <ReportHashtagDialog
        open={reportDialog.isOpen}
        onOpenChange={reportDialog.setOpen}
        tagName={name}
      />
      <Card className="flex h-full w-full flex-col overflow-hidden rounded-none ring-0">
        <CardHeader className="mx-auto flex w-full max-w-2xl flex-row items-center gap-2">
          <HashIcon size={22} />
          <div>
            <CardTitle>{(tag?.name ?? name) || "Hashtag"}</CardTitle>
            <CardDescription>
              {tag
                ? `Created ${formatRelativeDate(tag.createdAt)} · ${tag.postCount.toLocaleString()} posts`
                : "Hashtag not found"}
            </CardDescription>
          </div>
          {tag && (
            <Button
              className="ml-auto text-muted-foreground"
              variant="ghost"
              size="icon"
              aria-label="Report hashtag"
              onClick={reportDialog.open}
            >
              <FlagIcon />
            </Button>
          )}
        </CardHeader>
        <div className="grow overflow-y-auto">
          <div className="max-h-full grow scroll-fade scrollbar-thin scrollbar-thumb-border overflow-y-auto">
            <div className="mx-auto max-w-2xl py-10">
              <CardContent>
                {isLoading ? (
                  <div className="flex justify-center">
                    <Spinner />
                  </div>
                ) : name ? (
                  <ScrollContent name={name} />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Choose a hashtag to explore its posts.
                  </p>
                )}
              </CardContent>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
