import {
  BanIcon,
  BellOffIcon,
  EllipsisIcon,
} from "lucide-react"

import { useBlockUserMutation, useMuteUserMutation } from "~/api/users"
import { Button } from "~/components/ui/button"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"
import type { IconActionItem } from "~/types"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../../components/ui/dropdown-menu"

type ProfileEllipsisActionsProps = {
  userId: string
}

export default function ProfileEllipsisActions({
  userId,
}: ProfileEllipsisActionsProps) {
  const [muteUser, { isLoading: muting }] = useMuteUserMutation()
  const [blockUser, { isLoading: blocking }] = useBlockUserMutation()

  async function run(action: () => Promise<unknown>, title: string) {
    try {
      await action()
      toastSuccess({ title })
    } catch (error) {
      toastError({ title: "Could not update user", description: getApiErrorMessage(error) })
    }
  }

  const items: IconActionItem[] = [
    {
      label: "Mute",
      icon: BellOffIcon,
      disabled: muting,
      onClick: () => void run(() => muteUser(userId).unwrap(), "User muted"),
    },
    {
      label: "Block",
      icon: BanIcon,
      variant: "destructive",
      disabled: blocking,
      onClick: () => void run(() => blockUser(userId).unwrap(), "User blocked"),
    },
  ]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button
          variant="ghost"
          className="text-muted-foreground"
          size="icon"
          aria-label="Profile actions"
        >
          <EllipsisIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-32 text-muted-foreground">
        <DropdownMenuGroup>
          {items.map(item => (
            <DropdownMenuItem
              key={item.label}
              onClick={item.onClick}
              variant={item.variant}
              disabled={item.disabled}
            >
              <item.icon />
              {item.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
