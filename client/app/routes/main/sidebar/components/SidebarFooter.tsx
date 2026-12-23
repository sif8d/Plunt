import {
  Bug,
  ChevronsUpDownIcon,
  CircleQuestionMarkIcon,
  InfoIcon,
  LogOutIcon,
  ScaleIcon,
  ScrollTextIcon,
  SettingsIcon,
  ShieldLockIcon,
  SquareExclamationPointIcon,
  User2Icon,
} from "lucide-react"
import { Link } from "react-router"
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "~/components/ui/sidebar"
import { useDialog } from "~/hooks/use-dialog"
import { useAppSelector } from "~/store/hooks"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../../../../components/ui/dropdown-menu"

const items1 = [
  {
    href: "/settings",
    label: "Settings",
    icon: SettingsIcon,
  },
]

export function NavUser() {
  const { isMobile } = useSidebar()
  const faqDialog = useDialog("faq")
  const reportIssueDialog = useDialog("reportIssue")
  const logoutDialog = useDialog("logout")
  const authUser = useAppSelector(state => state.auth.user)
  const user = {
    name: authUser?.name ?? authUser?.username ?? "Account",
    username: authUser?.username ?? authUser?.email ?? "",
    avatar: authUser?.avatar ?? "",
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="text-muted-foreground aria-expanded:bg-muted"
              />
            }
          >
            <Avatar>
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback>
                <User2Icon className="text-muted-foreground" />
              </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-start text-sm leading-tight">
              <span className="truncate font-medium">{user.name}</span>
              <span className="truncate text-xs">{user.username}</span>
            </div>
            <ChevronsUpDownIcon className="ms-auto size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-fit"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuGroup>
              {items1.map((item) => (
                <Link to={item.href}>
                  <DropdownMenuItem className="text-muted-foreground">
                    <item.icon />
                    {item.label}
                  </DropdownMenuItem>
                </Link>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger className="text-muted-foreground">
                  <ScaleIcon />
                  Legal
                </DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent>
                    <Link to="/terms">
                      <DropdownMenuItem className="text-muted-foreground">
                        <ScrollTextIcon /> Terms of services
                      </DropdownMenuItem>
                    </Link>
                    <Link to="/privacy">
                      <DropdownMenuItem className="text-muted-foreground">
                        <ShieldLockIcon /> Privacy policy
                      </DropdownMenuItem>
                    </Link>
                  </DropdownMenuSubContent>
                </DropdownMenuPortal>
              </DropdownMenuSub>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger className="text-muted-foreground">
                  <CircleQuestionMarkIcon />
                  Help
                </DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent>
                    <Link to="/about">
                      <DropdownMenuItem className="text-muted-foreground">
                        <InfoIcon /> About Plunt
                      </DropdownMenuItem>
                    </Link>
                    <DropdownMenuItem
                      className="text-muted-foreground"
                      onClick={faqDialog.open}
                    >
                      <SquareExclamationPointIcon /> FAQ
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-muted-foreground"
                      onClick={reportIssueDialog.open}
                    >
                      <Bug /> Report issue
                    </DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuPortal>
              </DropdownMenuSub>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={logoutDialog.open}
                className="text-muted-foreground"
              >
                <LogOutIcon />
                Log out
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
