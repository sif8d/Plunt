import {
  BookmarkIcon,
  HeartIcon,
  MessageCircleIcon,
  ThumbsDownIcon,
} from "lucide-react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../../../components/ui/empty"

export default function ActivityEmpty({
  value,
}: {
  value: "likes" | "dislikes" | "saved" | "comments"
}) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          {value == "likes" ? (
            <HeartIcon />
          ) : value == "dislikes" ? (
            <ThumbsDownIcon />
          ) : value == "comments" ? (
            <MessageCircleIcon />
          ) : (
            <BookmarkIcon />
          )}
        </EmptyMedia>
        <EmptyTitle>
          No{" "}
          {value == "likes"
            ? "liked content"
            : value == "dislikes"
              ? "disliked content"
              : value == "saved"
                ? "saved content"
                : value}{" "}
          yet
        </EmptyTitle>
        <EmptyDescription>
          You haven&apos;t{" "}
          {value == "likes"
            ? "liked"
            : value == "dislikes"
              ? "disliked"
              : value == "comments"
                ? "commented on"
                : "saved"}{" "}
          any content yet.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
