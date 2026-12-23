import { useEffect, useState } from "react"

import { useSearchPostsQuery } from "~/api/posts"
import { useSearchTagsQuery } from "~/api/tags"
import { useSearchUsersQuery } from "~/api/users"
import InfiniteScrollSentinel from "~/components/infinite-scroll-sentinel"
import { Spinner } from "~/components/ui/spinner"
import { useAccumulatedItems } from "~/hooks/use-accumulated-items"
import type { ExploreScrollContentProps } from "~/types"
import { ExploreNoResultEmpty } from "../../items/empty/ExploreNoResultEmpty"
import Post2Item from "../../items/post/sec-post/Post2Item"
import TagItem from "../../items/tag/TagItem"
import UserItem from "../../items/user/UserItem"
import { ExploreSearchPrompt } from "./ExploreSearchPrompt"

type ExploreScrollContentComponentProps = ExploreScrollContentProps & {
  query: string
  onSearchingChange?: (isSearching: boolean) => void
}

function PostsTab({
  query,
  onSearchingChange,
}: {
  query: string
  onSearchingChange?: (isSearching: boolean) => void
}) {
  const [page, setPage] = useState(1)
  const { data, currentData, isLoading, isError, isFetching } =
    useSearchPostsQuery(
      {
        q: query,
        page,
        limit: 20,
      },
      { skip: !query, refetchOnMountOrArgChange: true }
    )
  const posts = useAccumulatedItems(currentData?.items, page, query)

  useEffect(() => {
    onSearchingChange?.(Boolean(query) && page === 1 && isFetching)
  }, [query, page, isFetching, onSearchingChange])

  if (!query) {
    return <ExploreSearchPrompt type="posts" />
  }

  if (isLoading && posts.length === 0) {
    return (
      <div className="flex justify-center py-10">
        <Spinner />
      </div>
    )
  }

  if (isError && !data && posts.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        Could not search posts.
      </p>
    )
  }

  if (!data && posts.length === 0) {
    return (
      <div className="flex justify-center py-10">
        <Spinner />
      </div>
    )
  }

  if (data && data.items.length === 0 && posts.length === 0) {
    return <ExploreNoResultEmpty type="posts" />
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid scroll-fade scrollbar-thin scrollbar-thumb-border scrollbar-gutter-both grid-cols-1 gap-2 p-1 sm:grid-cols-2">
        {posts.map((post) => (
          <Post2Item key={post.id} id={post.id} title={post.title} />
        ))}
      </div>
      <InfiniteScrollSentinel
        hasNextPage={Boolean(data?.meta.hasNextPage) && !isError}
        isFetching={isFetching}
        onLoadMore={() => setPage((current) => current + 1)}
      />
    </div>
  )
}

function TagsTab({
  query,
  onSearchingChange,
}: {
  query: string
  onSearchingChange?: (isSearching: boolean) => void
}) {
  const [page, setPage] = useState(1)
  const { data, currentData, isLoading, isError, isFetching } =
    useSearchTagsQuery(
      {
        q: query,
        page,
        limit: 20,
      },
      { skip: !query, refetchOnMountOrArgChange: true }
    )
  const tags = useAccumulatedItems(currentData?.items, page, query)

  useEffect(() => {
    onSearchingChange?.(Boolean(query) && page === 1 && isFetching)
  }, [query, page, isFetching, onSearchingChange])

  if (!query) {
    return <ExploreSearchPrompt type="tags" />
  }

  if (isLoading && tags.length === 0) {
    return (
      <div className="flex justify-center py-10">
        <Spinner />
      </div>
    )
  }

  if (isError && !data && tags.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        Could not search tags.
      </p>
    )
  }

  if (!data && tags.length === 0) {
    return (
      <div className="flex justify-center py-10">
        <Spinner />
      </div>
    )
  }

  if (data && data.items.length === 0 && tags.length === 0) {
    return <ExploreNoResultEmpty type="tags" />
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex scroll-fade scrollbar-thin scrollbar-thumb-border scrollbar-gutter-both flex-col gap-2">
        {tags.map((tag) => (
          <TagItem
            key={tag.id}
            id={tag.id}
            name={tag.name}
            postCount={tag.postCount}
          />
        ))}
      </div>
      <InfiniteScrollSentinel
        hasNextPage={Boolean(data?.meta.hasNextPage) && !isError}
        isFetching={isFetching}
        onLoadMore={() => setPage((current) => current + 1)}
      />
    </div>
  )
}

function UsersTab({
  query,
  onSearchingChange,
}: {
  query: string
  onSearchingChange?: (isSearching: boolean) => void
}) {
  const [page, setPage] = useState(1)
  const { data, currentData, isLoading, isError, isFetching } =
    useSearchUsersQuery(
      {
        q: query,
        page,
        limit: 20,
      },
      { skip: !query, refetchOnMountOrArgChange: true }
    )
  const users = useAccumulatedItems(currentData?.items, page, query)

  useEffect(() => {
    onSearchingChange?.(Boolean(query) && page === 1 && isFetching)
  }, [query, page, isFetching, onSearchingChange])

  if (!query) {
    return <ExploreSearchPrompt type="users" />
  }

  if (isLoading && users.length === 0) {
    return (
      <div className="flex justify-center py-10">
        <Spinner />
      </div>
    )
  }

  if (isError && !data && users.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        Could not search people.
      </p>
    )
  }

  if (!data && users.length === 0) {
    return (
      <div className="flex justify-center py-10">
        <Spinner />
      </div>
    )
  }

  if (data && data.items.length === 0 && users.length === 0) {
    return <ExploreNoResultEmpty type="users" />
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex scroll-fade scrollbar-thin scrollbar-thumb-border scrollbar-gutter-both flex-col gap-2">
        {users.map((user) => (
          <UserItem
            key={user.id}
            id={user.id}
            name={user.name}
            username={user.username}
            avatar={user.avatar}
            isFollowing={user.isFollowing}
            isRequested={user.isRequested}
          />
        ))}
      </div>
      <InfiniteScrollSentinel
        hasNextPage={Boolean(data?.meta.hasNextPage) && !isError}
        isFetching={isFetching}
        onLoadMore={() => setPage((current) => current + 1)}
      />
    </div>
  )
}

export default function ScrollContent({
  value,
  query,
  onSearchingChange,
}: ExploreScrollContentComponentProps) {
  if (value === "posts") {
    return <PostsTab query={query} onSearchingChange={onSearchingChange} />
  }

  if (value === "tags") {
    return <TagsTab query={query} onSearchingChange={onSearchingChange} />
  }

  return <UsersTab query={query} onSearchingChange={onSearchingChange} />
}
