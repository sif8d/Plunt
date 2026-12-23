import { BanIcon } from "lucide-react"

import { useGetRelationUsersQuery, useUnblockUserMutation } from "~/api/users"
import { Spinner } from "~/components/ui/spinner"
import { appUi } from "~/lib/ui"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"
import UserListEmpty from "../../items/empty/UserListEmpty"
import User3Item from "../../items/user/User3Item"

export default function Blocked() {
  const { data, isLoading, isError } = useGetRelationUsersQuery({
    relation: "blocked",
    page: 1,
    limit: 100,
  })
  const [unblockUser, { isLoading: unblocking }] = useUnblockUserMutation()
  const users = data?.items ?? []

  return (
    <div className={appUi("pageWithHeader", "flex h-full flex-col")}>
      <div className={appUi("pageHeader")}>
        <h1 className="font-heading text-base font-medium">Blocked users</h1>
      </div>
      <div className="grow">
        <div>
          {isLoading ? (
            <div className="flex justify-center py-10">
              <Spinner />
            </div>
          ) : isError && !data ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Could not load blocked users.
            </p>
          ) : !data ? (
            <div className="flex justify-center py-10">
              <Spinner />
            </div>
          ) : users.length === 0 ? (
            <div className="mx-auto max-w-2xl py-10">
              <UserListEmpty
                icon={BanIcon}
                title="No blocked users"
                description="People you block will appear here."
              />
            </div>
          ) : (
            <div className="mx-auto flex max-w-2xl flex-col gap-2 py-10">
              {users.map(user => (
                <User3Item
                  key={user.id}
                  id={user.id}
                  username={user.username}
                  avatar={user.avatar}
                  actionLabel="Unblock"
                  disabled={unblocking}
                  onAction={() => {
                    void unblockUser(user.id)
                      .unwrap()
                      .then(() => toastSuccess({ title: "User unblocked" }))
                      .catch(error =>
                        toastError({
                          title: "Could not unblock user",
                          description: getApiErrorMessage(error),
                        })
                      )
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
