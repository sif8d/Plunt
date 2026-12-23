import type { LucideIcon } from "lucide-react"
import {
  BanIcon,
  BellOffIcon,
  EllipsisIcon,
  FlagIcon,
  TrashIcon,
} from "lucide-react"
import { Button } from "~/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"

import { useUnblockUserMutation } from "~/api/users"
import { setSelectedId } from "~/features/selection/selection-slice"
import { useDialog } from "~/hooks/use-dialog"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"
import { useAppDispatch } from "~/store/hooks"

export default function ChatEllipsisActions({
  chatId,
  userId,
  isBlocked = false,
}: {
  chatId?: string
  userId?: string
  isBlocked?: boolean
}) {
  const dispatch = useAppDispatch()
  const deleteChatDialog = useDialog("deleteChat")
  const reportChatDialog = useDialog("reportChat")
  const muteUserDialog = useDialog("muteUser")
  const blockUserDialog = useDialog("blockUser")
  const [unblockUser, { isLoading: unblocking }] = useUnblockUserMutation()

  function selectChatId() {
    dispatch(setSelectedId({ type: "chat", id: chatId ?? null }))
  }

  function selectUserId() {
    dispatch(setSelectedId({ type: "user", id: userId ?? null }))
  }

  function handleBlockAction() {
    if (!userId) return

    if (!isBlocked) {
      selectUserId()
      blockUserDialog.open()
      return
    }

    void unblockUser(userId)
      .unwrap()
      .then(() => toastSuccess({ title: "User unblocked" }))
      .catch(error =>
        toastError({
          title: "Could not unblock user",
          description: getApiErrorMessage(error),
        })
      )
  }

  const ellipsisItems: {
    label: string
    variant: "default" | "destructive"
    icon: LucideIcon
    disabled?: boolean
    onclick: () => void
  }[] = [
    {
      label: "Delete chat",
      variant: "default",
      icon: TrashIcon,
      disabled: !chatId,
      onclick: () => {
        selectChatId()
        deleteChatDialog.open()
      },
    },
    {
      label: "Report",
      variant: "default",
      icon: FlagIcon,
      disabled: !chatId,
      onclick: () => {
        selectChatId()
        reportChatDialog.open()
      },
    },
    {
      label: "Mute",
      variant: "default",
      icon: BellOffIcon,
      disabled: !userId,
      onclick: () => {
        selectUserId()
        muteUserDialog.open()
      },
    },
    {
      label: isBlocked ? "Unblock" : "Block",
      variant: isBlocked ? "default" : "destructive",
      icon: BanIcon,
      disabled: !userId || unblocking,
      onclick: handleBlockAction,
    },
  ]
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button
          variant="outline"
          size="icon"
          className="border-none bg-transparent text-muted-foreground"
          aria-label="Chat actions"
        >
          <EllipsisIcon />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent>
        <DropdownMenuGroup>
          {ellipsisItems.map(item => (
            <DropdownMenuItem
              key={item.label}
              className="text-muted-foreground"
              variant={item.variant}
              disabled={item.disabled}
              onClick={item.onclick}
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
