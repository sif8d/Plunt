import { LogOutIcon, MonitorIcon, SmartphoneIcon } from "lucide-react"

import { Button } from "~/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "~/components/ui/item"
import { Spinner } from "~/components/ui/spinner"
import type { ActiveSession } from "~/types"

type SessionItemProps = {
  session: ActiveSession
  onLogout: (sessionId: ActiveSession["id"]) => void
  disabled?: boolean
}

export default function SessionItem({
  session,
  onLogout,
  disabled,
}: SessionItemProps) {
  const isMobile = /phone|android|iphone|ipad|mobile|tablet/i.test(
    session.device
  )
  const DeviceIcon = isMobile ? SmartphoneIcon : MonitorIcon

  return (
    <Item variant="outline">
      <ItemMedia variant="icon">
        <DeviceIcon />
      </ItemMedia>
      <ItemContent className="gap-1">
        <ItemTitle>
          {session.device} {session.isCurrent ? "· Current session" : ""}
        </ItemTitle>
        <ItemDescription>
          {session.location} · {session.lastActiveAt}
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button
          variant="outline"
          type="button"
          disabled={disabled}
          onClick={() => onLogout(session.id)}
        >
          {disabled ? <Spinner /> : <LogOutIcon />}
          Log out
        </Button>
      </ItemActions>
    </Item>
  )
}
