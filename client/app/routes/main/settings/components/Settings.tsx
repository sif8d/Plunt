import { lazy, Suspense } from "react"
import { useNavigation } from "react-router"

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { SidebarInset } from "~/components/ui/sidebar"
import { routeParamConfigs, useRouteParam } from "~/lib/route-params"
import FallbackSpinner from "../../items/fallback/Spinner"
import { SettingsSidebar } from "./Sidebar"

const DataControle = lazy(() => import("./main/data/DataControle"))
const Profile = lazy(() => import("./main/profile/Profile"))
const General = lazy(() => import("./main/general/General"))
const Notifications = lazy(() => import("./main/notifications/Notifications"))
const Security = lazy(() => import("./main/security/SecuritySettings"))
const Privacy = lazy(() => import("./main/privacy/Privacy"))
const Messages = lazy(() => import("./main/messages/Messages"))

const sections = {
  general: General,
  notifications: Notifications,
  security: Security,
  privacy: Privacy,
  messages: Messages,
  data: DataControle,
}

export default function SettingsLayout() {
  const navigation = useNavigation()
  const { value: section, setParamValue } = useRouteParam(
    routeParamConfigs["/settings"]
  )
  const Section = sections[section as keyof typeof sections] ?? Profile

  return (
    <div className="flex w-full flex-col gap-2 md:flex-row md:items-start">
      <div className="sticky top-0 z-20 border-b bg-background p-2 md:hidden">
        <Select
          value={section}
          onValueChange={(value) => {
            if (value) setParamValue(value)
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue>
              {routeParamConfigs["/settings"].options.find(
                (option) => option.value === section
              )?.label ?? "Settings"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {routeParamConfigs["/settings"].options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <SettingsSidebar className="hidden border-r bg-transparent md:sticky md:top-0 md:flex md:h-[calc(100svh-4rem)] md:overflow-y-auto" />
      <SidebarInset className="w-full min-w-0 flex-1 md:ps-0">
        <div>
          {section == "profile" ? (
            <div className="flex flex-col items-center">
              <Profile />
            </div>
          ) : (
            <Suspense fallback={<FallbackSpinner />}>
              <div className="flex flex-col items-center gap-2">
                <Section key={section} />
              </div>
            </Suspense>
          )}
        </div>
      </SidebarInset>
    </div>
  )
}
