import {
  BellIcon,
  DatabaseIcon,
  LockIcon,
  MessagesCircleIcon,
  Settings2Icon,
  ShieldIcon,
  User2Icon,
  type LucideIcon,
} from "lucide-react"
import * as React from "react"
import { Link } from "react-router"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarMenuButton,
  SidebarRail,
} from "~/components/ui/sidebar"
import { routeParamConfigs, useRouteParam } from "~/lib/route-params"

const icons: Record<string, LucideIcon> = {
  profile: User2Icon,
  general: Settings2Icon,
  notifications: BellIcon,
  security: ShieldIcon,
  privacy: LockIcon,
  messages: MessagesCircleIcon,
  data: DatabaseIcon,
}

const config = routeParamConfigs["/settings"]

export function SettingsSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const { value, toParamLocation } = useRouteParam(config)
  return (
    <Sidebar collapsible="none" {...props}>
      <SidebarContent>
        <SidebarGroup className="gap-1">
          {config.options.map((option) => {
            const Icon = icons[option.value]
            return (
              <SidebarMenuButton
                key={option.value}
                render={<Link to={toParamLocation(option.value)} />}
                isActive={value === option.value}
                size="lg"
                className="text-muted-foreground"
              >
                <Icon />
                <span>{option.label}</span>
              </SidebarMenuButton>
            )
          })}
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
