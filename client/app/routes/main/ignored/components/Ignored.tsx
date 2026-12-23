import { UserRoundXIcon } from "lucide-react"

import { useGetRelationUsersQuery, useUnmuteUserMutation } from "~/api/users"
import { Spinner } from "~/components/ui/spinner"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"
import { appUi } from "~/lib/ui"
import UserListEmpty from "../../items/empty/UserListEmpty"
import User3Item from "../../items/user/User3Item"

export default function Muted() {
  const { data, isLoading, isError } = useGetRelationUsersQuery({
    relation: "muted",
    page: 1,
    limit: 100,
  })
  const [unmuteUser, { isLoading: unmuting }] = useUnmuteUserMutation()
  const users = data?.items ?? []

  return (
    <div className={appUi("pageWithHeader", "flex h-full flex-col")}>
      <div className={appUi("pageHeader")}>
        <h1 className="font-heading text-base font-medium">Muted users</h1>
      </div>
      <div className="grow">
        <div>
          {isLoading ? (
            <div className="flex justify-center py-10">
              <Spinner />
            </div>
          ) : isError && !data ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Could not load muted users.
            </p>
          ) : !data ? (
            <div className="flex justify-center py-10">
              <Spinner />
            </div>
          ) : users.length === 0 ? (
            <div className="mx-auto max-w-2xl py-10">
              <UserListEmpty
                icon={UserRoundXIcon}
                title="No muted users"
                description="People you mute will appear here."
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
                  actionLabel="Unmute"
                  disabled={unmuting}
                  onAction={() => {
                    void unmuteUser(user.id)
                      .unwrap()
                      .then(() => toastSuccess({ title: "User unmuted" }))
                      .catch(error =>
                        toastError({
                          title: "Could not unmute user",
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
