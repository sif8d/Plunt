import { ChevronDownIcon } from "lucide-react"

import InfiniteScrollSentinel from "~/components/infinite-scroll-sentinel"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"
import type { ApiPost, ProfilePostOrder } from "~/types"
import Post from "../../items/post/initial-post/Post"
import ProfileEmpty from "./ProfileEmpty"

const sortOptions: { value: ProfilePostOrder; label: string }[] = [
  { value: "most_liked", label: "Likes" },
  { value: "most_viewed", label: "Most viewed" },
  { value: "most_disliked", label: "Dislikes" },
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
]

export default function ProfilePosts({
  posts,
  isSelf,
  username,
  isPrivate = false,
  sort = "newest",
  onSortChange,
  hasNextPage = false,
  isFetching = false,
  onLoadMore,
}: {
  posts: ApiPost[]
  isSelf: boolean
  username: string
  isPrivate?: boolean
  sort?: ProfilePostOrder
  onSortChange?: (sort: ProfilePostOrder) => void
  hasNextPage?: boolean
  isFetching?: boolean
  onLoadMore?: () => void
}) {
  const currentSortLabel =
    sortOptions.find((option) => option.value === sort)?.label ?? "Newest"

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Posts</CardTitle>
        {onSortChange && !isPrivate ? (
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button
                id="profile-posts-sort"
                type="button"
                variant="outline"
                aria-label="Sort posts"
              >
                {currentSortLabel}
                <ChevronDownIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuGroup>
                <DropdownMenuRadioGroup
                  value={sort}
                  onValueChange={(value) => {
                    if (value) onSortChange(value as ProfilePostOrder)
                  }}
                >
                  {sortOptions.map((option) => (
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
        ) : null}
      </CardHeader>

      <CardContent className="flex flex-col items-center gap-4">
        {!onSortChange && posts.length === 0 ? (
          <ProfileEmpty
            value={isPrivate ? "private" : "empty"}
            username={username}
          />
        ) : (
          <>
            {posts.map((post) => (
              <Post key={post.id} post={post} isOwner={isSelf} />
            ))}
            <InfiniteScrollSentinel
              hasNextPage={hasNextPage && !isPrivate}
              isFetching={isFetching}
              onLoadMore={() => onLoadMore?.()}
            />
          </>
        )}
      </CardContent>
    </Card>
  )
}
