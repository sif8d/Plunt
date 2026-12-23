import {
  ActivityIcon,
  BellIcon,
  HomeIcon,
  MailIcon,
  PlusCircleIcon,
  SearchIcon,
  UserCircle2Icon,
} from "lucide-react"
import { Link, useLocation } from "react-router"
import { useGetChatUnreadCountQuery } from "~/api/chat"
import { useGetUnreadNotificationCountQuery } from "~/api/notifications"
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
} from "~/components/ui/sidebar"
import { useDialog } from "~/hooks/use-dialog"
import { useAppSelector } from "~/store/hooks"

export function NavMain() {
  const { pathname } = useLocation()
  const createPostDialog = useDialog("createPost")
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated)
  const { data: unreadCount = 0 } = useGetUnreadNotificationCountQuery(
    undefined,
    { skip: !isAuthenticated }
  )
  const { data: chatUnreadCount = 0 } = useGetChatUnreadCountQuery(undefined, {
    skip: !isAuthenticated,
  })
  const items = [
    {
      title: "Home",
      icon: HomeIcon,
      url: "/",
    },
    {
      title: "Notifications",
      icon: BellIcon,
      url: "/notifications",
    },
    {
      title: "Chat",
      icon: MailIcon,
      url: "/chat",
    },
    {
      title: "Explore",
      icon: SearchIcon,
      url: "/explore",
    },
    {
      title: "Activity",
      icon: ActivityIcon,
      url: "/activity",
    },
    {
      title: "Profile",
      icon: UserCircle2Icon,
      url: "/profile",
    },
  ]
  return (
    <SidebarGroup>
      <SidebarMenu>
        {items.map((item) => {
          return (
            <SidebarMenuButton
              key={item.url}
              render={<Link to={item.url} />}
              isActive={pathname === item.url}
              tooltip={item.title}
              size="lg"
              className="overflow-visible text-muted-foreground"
            >
              <div className="relative flex aspect-square size-8 items-center justify-center rounded-lg">
                <item.icon />
                {(() => {
                  const badgeCount =
                    item.url === "/notifications"
                      ? unreadCount
                      : item.url === "/chat"
                        ? chatUnreadCount
                        : 0
                  if (badgeCount <= 0) return null
                  return (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive p-1 text-[10px] leading-none font-medium text-white">
                      {badgeCount > 9 ? "9+" : badgeCount}
                    </span>
                  )
                })()}
              </div>
              <span>{item.title}</span>
            </SidebarMenuButton>
          )
        })}
        <SidebarMenuButton
          tooltip="Create"
          size="lg"
          className="text-muted-foreground"
          onClick={createPostDialog.open}
        >
          <div className="flex aspect-square size-8 items-center justify-center rounded-lg">
            <PlusCircleIcon />
          </div>
          <span>Create</span>
        </SidebarMenuButton>
      </SidebarMenu>
    </SidebarGroup>
  )
}
