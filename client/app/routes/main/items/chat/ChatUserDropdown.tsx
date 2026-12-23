import { BellOffIcon, FlagIcon, TrashIcon } from "lucide-react"
import type React from "react"

import { setSelectedId } from "~/features/selection/selection-slice"
import { useDialog } from "~/hooks/use-dialog"
import { useAppDispatch } from "~/store/hooks"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../../components/ui/dropdown-menu"

export default function ChatUserDropdown({
  children,
  chatId,
}: {
  children: React.ReactNode
  chatId?: string
}) {
  const dispatch = useAppDispatch()
  const deleteDialog = useDialog("deleteChat")
  const reportDialog = useDialog("reportChat")
  const muteDialog = useDialog("muteUser")

  function selectChat() {
    dispatch(setSelectedId({ type: "chat", id: chatId ?? null }))
  }

  function selectUser() {
    dispatch(setSelectedId({ type: "user", id: chatId ?? null }))
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>{children}</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem
          className="text-muted-foreground"
          onClick={() => {
            selectUser()
            muteDialog.open()
          }}
        >
          <BellOffIcon />
          Mute
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-muted-foreground"
          onClick={() => {
            selectChat()
            reportDialog.open()
          }}
        >
          <FlagIcon />
          Report
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          className="text-muted-foreground"
          onClick={() => {
            selectChat()
            deleteDialog.open()
          }}
        >
          <TrashIcon />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
