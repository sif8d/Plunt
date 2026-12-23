import { CheckCheckIcon } from "lucide-react"
import { Button } from "~/components/ui/button"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "~/components/ui/tabs"
import { routeParamConfigs, useRouteParam } from "~/lib/route-params"
import { appUi } from "~/lib/ui"
import {
  useGetUnreadNotificationCountQuery,
  useMarkAllNotificationsReadMutation,
} from "~/api/notifications"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"
import type { ApiNotificationTab, NotificationsTab } from "~/types"
import ScrollContent from "./ScrollContent"

const config = routeParamConfigs["/notifications"]

export default function Notifications() {
  const { value, setParamValue } = useRouteParam(config)
  const tab = (value as NotificationsTab) ?? "all"
  const { data: unreadCount = 0 } = useGetUnreadNotificationCountQuery()
  const [markAllRead, { isLoading }] = useMarkAllNotificationsReadMutation()

  async function handleMarkAllRead() {
    try {
      await markAllRead({ tab: value as ApiNotificationTab }).unwrap()
      toastSuccess({ title: "Notifications marked as read" })
    } catch (error) {
      toastError({
        title: "Could not mark notifications read",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Tabs
      value={tab}
      onValueChange={(nextValue) => {
        if (nextValue) setParamValue(nextValue)
      }}
      className={appUi("pageWithHeader", "flex h-full flex-col")}
    >
      <div className={appUi("pageHeader", "flex-col items-stretch")}>
        <div className="flex w-full items-center justify-between gap-2">
          <h1 className="font-heading text-base font-medium">Notifications</h1>
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              disabled={isLoading}
              onClick={() => void handleMarkAllRead()}
            >
              <CheckCheckIcon /> Mark all read
            </Button>
          )}
        </div>
        <TabsList variant="line" className="h-auto max-w-full flex-wrap p-0">
          {config.options.map((option) => (
            <TabsTrigger
              key={option.value}
              className="px-3"
              value={option.value}
            >
              {option.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      <div className="w-full py-6 sm:py-10">
        {config.options.map((option) => (
          <TabsContent key={option.value} value={option.value}>
            <ScrollContent value={option.value as NotificationsTab} />
          </TabsContent>
        ))}
      </div>
    </Tabs>
  )
}
