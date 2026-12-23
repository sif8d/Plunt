import { useNavigate } from "react-router"

import { baseApi } from "~/api/base-api"
import { useRemoveSessionMutation } from "~/api/users"
import { Button } from "~/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog"
import { ItemGroup } from "~/components/ui/item"
import { Spinner } from "~/components/ui/spinner"
import { clearCredentials } from "~/features/auth/auth-slice"
import { useDialog } from "~/hooks/use-dialog"
import { useSettingsSection } from "~/hooks/use-settings-section"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"
import { useAppDispatch } from "~/store/hooks"
import type { ActiveSession } from "~/types"
import ActiveSessionsEmpty from "./ActivesessionsEmpty"
import SessionItem from "./SessionItem"

export default function ActiveSessionsDialog() {
  const dialog = useDialog("activeSessions")
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { data, isLoading, isError } = useSettingsSection("security")
  const [removeSession, { isLoading: removing }] = useRemoveSessionMutation()

  const sessions: ActiveSession[] = (data?.activeSessions ?? []).map(
    (session) => ({
      id: session._id,
      device: `${session.device === "phone" ? "Phone" : session.device === "computer" ? "Computer" : "Device"}${
        session.browser ? ` · ${session.browser}` : ""
      }`,
      location: session.location ?? "Unknown location",
      lastActiveAt: session.date
        ? new Date(session.date).toLocaleString()
        : "Unknown time",
      isCurrent: data?.currentSessionId === session._id,
    })
  )

  async function handleLogout(sessionId: ActiveSession["id"]) {
    try {
      const result = await removeSession(sessionId).unwrap()
      if (result.loggedOut) {
        dispatch(clearCredentials())
        dispatch(baseApi.util.resetApiState())
        dialog.close()
        navigate("/login")
      } else {
        toastSuccess({ title: "Session removed" })
      }
    } catch (error) {
      toastError({
        title: "Could not remove session",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Dialog open={dialog.isOpen} onOpenChange={dialog.setOpen}>
      <DialogTrigger>
        <Button variant="outline" id="active-sessions" type="button">
          Manage
        </Button>
      </DialogTrigger>
      <DialogContent className="px-0 sm:max-w-lg">
        <DialogHeader className="px-6">
          <DialogTitle>Active sessions</DialogTitle>
          <DialogDescription>
            Devices currently logged into your account. Log out any session you
            do not recognize.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] scroll-fade scrollbar-thin scrollbar-thumb-border scrollbar-gutter-both overflow-y-scroll px-4 pb-2">
          {isLoading ? (
            <div className="flex h-full justify-center py-6">
              <Spinner />
            </div>
          ) : isError && !data ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Could not load active sessions.
            </p>
          ) : !data ? (
            <div className="flex h-full justify-center py-6">
              <Spinner />
            </div>
          ) : sessions.length > 0 ? (
            <ItemGroup className="flex flex-col-reverse gap-2">
              {sessions.map((session) => (
                <SessionItem
                  key={session.id}
                  session={session}
                  disabled={removing}
                  onLogout={(id) => void handleLogout(id)}
                />
              ))}
            </ItemGroup>
          ) : (
            <ActiveSessionsEmpty />
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
