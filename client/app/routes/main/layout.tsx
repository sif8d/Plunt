import {
  Link,
  Navigate,
  Outlet,
  useLocation,
  useNavigation,
  useSearchParams,
} from "react-router"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "~/components/ui/breadcrumb"
import { Separator } from "~/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "~/components/ui/sidebar"
import { useDialog } from "~/hooks/use-dialog"
import { getRouteParamConfig, resolveRouteParam } from "~/lib/route-params"
import { AppSidebar } from "~/routes/main/sidebar/components/Sidebar"
import { useAppSelector } from "~/store/hooks"
import GlobalDialogs from "./components/GlobalDialogs"
import FallbackSpinner from "./items/fallback/Spinner"

const sidebarItems = [
  {
    url: "/",
    title: "Home",
  },
  {
    url: "/profile",
    title: "Profile",
  },
  {
    url: "/notifications",
    title: "Notifications",
  },
  {
    url: "/chat",
    title: "Chat",
  },
  {
    url: "/explore",
    title: "Explore",
  },
  {
    url: "/settings",
    title: "Settings",
  },
  {
    url: "/activity",
    title: "Activity",
  },
  {
    url: "/muted",
    title: "Muted users",
  },
  {
    url: "/blocked",
    title: "Blocked users",
  },
]

export default function MainLayout() {
  const { pathname } = useLocation()
  const [searchParams] = useSearchParams()
  const navigation = useNavigation()
  const config = getRouteParamConfig(pathname)
  const rawValue = config ? searchParams.get(config.param) : null
  const currentParam =
    config && rawValue !== null ? resolveRouteParam(config, rawValue) : null
  const mobileSidebar = useDialog("sidebar")
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return (
    <SidebarProvider
      mobileOpen={mobileSidebar.isOpen}
      onMobileOpenChange={mobileSidebar.setOpen}
    >
      <AppSidebar />
      <SidebarInset className="max-h-screen min-w-0">
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ms-1 text-muted-foreground" />
            <Separator
              orientation="vertical"
              className="me-2 data-vertical:h-4 data-vertical:self-auto"
            />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="min-w-0">
                  <Link to={pathname} className="block truncate">
                    {config?.title ??
                      sidebarItems.find((item) => item.url === pathname)
                        ?.title ??
                      "Home"}
                  </Link>
                </BreadcrumbItem>
                {currentParam && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem className="max-w-40 min-w-0 sm:max-w-none">
                      <span className="block truncate">
                        {currentParam.label}
                      </span>
                    </BreadcrumbItem>
                  </>
                )}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>
        <main className="flex min-h-0 max-w-full min-w-0 flex-1 scroll-fade-b scrollbar-thin scrollbar-thumb-border flex-col overflow-y-scroll">
          {navigation.state == "loading" ? <FallbackSpinner /> : <Outlet />}
        </main>
      </SidebarInset>
      <GlobalDialogs />
    </SidebarProvider>
  )
}
