import { useState } from "react"
import { useNavigate } from "react-router"

import {
  useDeleteNotificationMutation,
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
} from "~/api/notifications"
import InfiniteScrollSentinel from "~/components/infinite-scroll-sentinel"
import { Spinner } from "~/components/ui/spinner"
import { useAccumulatedItems } from "~/hooks/use-accumulated-items"
import { useSettingsSection } from "~/hooks/use-settings-section"
import type { ApiNotificationTab, NotificationsTab } from "~/types"
import NotificationItem from "../../items/notification/NotificationItem"
import NotificationsEmpty from "./NotificationsEmpty"

export default function ScrollContent({
  value = "all",
}: {
  value?: NotificationsTab
}) {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const { data, currentData, isLoading, isError, isFetching } =
    useGetNotificationsQuery({
      tab: value as ApiNotificationTab,
      page,
      limit: 20,
    })
  const {
    data: notificationSettings,
    isLoading: isSettingsLoading,
  } = useSettingsSection("notifications")
  const [markRead] = useMarkNotificationReadMutation()
  const [deleteNotification] = useDeleteNotificationMutation()

  const notifications = useAccumulatedItems(currentData?.items, page, value)
  const notificationsDisabled = notificationSettings?.enable === false

  if ((isLoading && notifications.length === 0) || isSettingsLoading) {
    return (
      <div className="flex h-full justify-center py-10">
        <Spinner />
      </div>
    )
  }

  if (isError && !data && notifications.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        Could not load notifications.
      </p>
    )
  }

  if (notificationsDisabled) {
    return <NotificationsEmpty value={value} disabled />
  }

  if (!data && notifications.length === 0) {
    return (
      <div className="flex h-full justify-center py-10">
        <Spinner />
      </div>
    )
  }

  if (data && data.items.length === 0 && notifications.length === 0) {
    return <NotificationsEmpty value={value} />
  }

  return (
    <div className="flex h-full flex-col gap-2">
      {notifications.map((notification) => (
        <NotificationItem
          key={notification.id}
          type={notification.type}
          title={notification.title}
          excerpt={notification.excerpt}
          dateLabel={notification.dateLabel}
          actorId={notification.actorId}
          isRead={notification.isRead}
          onOpen={() => {
            if (!notification.isRead) {
              void markRead(notification.id)
            }
            if (notification.targetUrl) {
              navigate(notification.targetUrl)
            }
          }}
          onClear={() => {
            void deleteNotification(notification.id)
          }}
        />
      ))}
      <InfiniteScrollSentinel
        hasNextPage={Boolean(data?.meta.hasNextPage) && !isError}
        isFetching={isFetching}
        onLoadMore={() => setPage((current) => current + 1)}
      />
    </div>
  )
}
