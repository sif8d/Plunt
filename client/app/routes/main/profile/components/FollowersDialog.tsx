import { UsersRoundIcon } from "lucide-react"
import type React from "react"
import { useState } from "react"

import {
  useGetPublicRelationUsersQuery,
  useGetRelationUsersQuery,
  useRemoveFollowerMutation,
} from "~/api/users"
import InfiniteScrollSentinel from "~/components/infinite-scroll-sentinel"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog"
import { ItemGroup } from "~/components/ui/item"
import { Spinner } from "~/components/ui/spinner"
import { useDialog } from "~/hooks/use-dialog"
import { useAccumulatedItems } from "~/hooks/use-accumulated-items"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"
import UserListEmpty from "~/routes/main/items/empty/UserListEmpty"
import User2Item from "~/routes/main/items/user/UserItem"
import type { FollowersTab } from "~/types"

const PEOPLE_PAGE_SIZE = 20

type FollowersDialogProps = {
  value: FollowersTab
  username: string
  isSelf: boolean
  children: React.ReactNode
}

export default function FollowersDialog({
  value,
  username,
  isSelf,
  children,
}: FollowersDialogProps) {
  const dialog = useDialog("followers", { tab: value })
  const relation = value === "Followers" ? "followers" : "following"
  const [removeFollower] = useRemoveFollowerMutation()
  const [removingId, setRemovingId] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const resetKey = `${isSelf ? "own" : username}:${relation}:${reloadKey}`

  const ownQuery = useGetRelationUsersQuery(
    { relation, page, limit: PEOPLE_PAGE_SIZE },
    { skip: !isSelf || !dialog.isOpen }
  )
  const publicQuery = useGetPublicRelationUsersQuery(
    { username, relation, page, limit: PEOPLE_PAGE_SIZE },
    { skip: isSelf || !dialog.isOpen }
  )
  const data = isSelf ? ownQuery.data : publicQuery.data
  const currentData = isSelf ? ownQuery.currentData : publicQuery.currentData
  const isLoading = isSelf ? ownQuery.isLoading : publicQuery.isLoading
  const isFetching = isSelf ? ownQuery.isFetching : publicQuery.isFetching
  const isError = isSelf ? ownQuery.isError : publicQuery.isError
  const error = isSelf ? ownQuery.error : publicQuery.error
  const people = useAccumulatedItems(currentData?.items, page, resetKey)

  function handleOpenChange(open: boolean) {
    if (open) {
      setPage(1)
      setReloadKey((current) => current + 1)
    }
    dialog.setOpen(open)
  }

  async function handleRemoveFollower(userId: string) {
    setRemovingId(userId)

    try {
      await removeFollower(userId).unwrap()
      setPage(1)
      setReloadKey((current) => current + 1)
      toastSuccess({ title: "Follower removed" })
    } catch (err) {
      toastError({
        title: "Could not remove follower",
        description: getApiErrorMessage(err),
      })
    } finally {
      setRemovingId(null)
    }
  }

  return (
    <Dialog open={dialog.isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger>{children}</DialogTrigger>
      <DialogContent className="px-0">
        <DialogHeader className="px-4">
          <DialogTitle>{value}</DialogTitle>
        </DialogHeader>
        <div className="max-h-[50vh] scroll-fade scrollbar-thin scrollbar-thumb-border scrollbar-gutter-both overflow-y-scroll px-2">
          {isLoading && people.length === 0 ? (
            <div className="flex justify-center py-6">
              <Spinner />
            </div>
          ) : isError && !data && people.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-muted-foreground">
              {getApiErrorMessage(error, `Could not load ${relation}.`)}
            </p>
          ) : !data && people.length === 0 ? (
            <div className="flex justify-center py-6">
              <Spinner />
            </div>
          ) : data && data.items.length === 0 && people.length === 0 ? (
            <UserListEmpty
              icon={UsersRoundIcon}
              title={`No ${value.toLowerCase()} yet`}
              description={
                value === "Followers"
                  ? "When people follow this account, they'll appear here."
                  : "When this account follows people, they'll appear here."
              }
            />
          ) : (
            <ItemGroup className="flex flex-col gap-2">
              {people.map(person => (
                <User2Item
                  key={person.id}
                  id={person.id}
                  username={person.username}
                  avatar={person.avatar}
                  isFollowing={person.isFollowing}
                  isRequested={person.isRequested}
                  onRemove={
                    isSelf && value === "Followers"
                      ? () => void handleRemoveFollower(person.id)
                      : undefined
                  }
                  removeDisabled={removingId !== null}
                  removing={removingId === person.id}
                />
              ))}
              <InfiniteScrollSentinel
                hasNextPage={Boolean(data?.meta.hasNextPage) && !isError}
                isFetching={isFetching}
                onLoadMore={() => setPage((current) => current + 1)}
              />
            </ItemGroup>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
