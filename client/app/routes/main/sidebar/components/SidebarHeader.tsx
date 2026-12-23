import { BrainOff } from "lucide-react"
import { Link } from "react-router"
import { SidebarMenuButton } from "~/components/ui/sidebar"

export default function PluntLogo() {
  return (
    <Link to="/">
      <SidebarMenuButton size="lg">
        <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-accent-foreground text-sidebar-primary-foreground">
          <BrainOff />
        </div>
        Plunt
      </SidebarMenuButton>
    </Link>
  )
}
