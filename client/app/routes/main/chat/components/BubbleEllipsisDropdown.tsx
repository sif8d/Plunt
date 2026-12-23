import {
  CopyIcon,
  EllipsisIcon,
  PenLineIcon,
  ReplyIcon,
  TrashIcon,
} from "lucide-react"

import { toast } from "~/components/ui/toast"
import { setSelectedId } from "~/features/selection/selection-slice"
import { useDialog } from "~/hooks/use-dialog"
import { useAppDispatch } from "~/store/hooks"
import type { IconActionItem } from "~/types"
import { Button } from "../../../../components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../../components/ui/dropdown-menu"
import { useChatComposer } from "./ChatComposerContext"

type BubbleEllipsisDropdownProps = {
  type: "user" | "other"
  message?: string
  messageId?: string
}

export default function BubbleEllipsisDropdown({
  type,
  message = "",
  messageId,
}: BubbleEllipsisDropdownProps) {
  const dispatch = useAppDispatch()
  const deleteDialog = useDialog("deleteMessage")
  const { startReply, startEdit } = useChatComposer()

  async function handleCopy() {
    if (!message) return

    try {
      await navigator.clipboard.writeText(message)
      toast.add({ title: "Message copied", type: "success" })
    } catch {
      toast.add({ title: "Couldn't copy message", type: "error" })
    }
  }

  const items1: IconActionItem[] = [
    {
      label: "Copy",
      icon: CopyIcon,
      variant: "default",
      onClick: handleCopy,
    },
    {
      label: "Reply",
      icon: ReplyIcon,
      variant: "default",
      onClick: () => startReply(message, messageId),
    },
  ]

  const items2: IconActionItem[] = [
    {
      label: "Edit",
      icon: PenLineIcon,
      variant: "default",
      onClick: () => startEdit(message, messageId),
    },
    {
      label: "Delete",
      icon: TrashIcon,
      variant: "destructive",
      onClick: () => {
        dispatch(setSelectedId({ type: "message", id: messageId ?? null }))
        deleteDialog.open()
      },
    },
  ]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground"
        >
          <EllipsisIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          {items1.map(item => (
            <DropdownMenuItem
              key={item.label}
              onClick={item.onClick}
              className="text-muted-foreground"
              variant={item.variant}
            >
              <item.icon />
              {item.label}
            </DropdownMenuItem>
          ))}
          {type === "user" && (
            <>
              <DropdownMenuSeparator />
              {items2.map(item => (
                <DropdownMenuItem
                  key={item.label}
                  onClick={item.onClick}
                  className="text-muted-foreground"
                  variant={item.variant}
                >
                  <item.icon />
                  {item.label}
                </DropdownMenuItem>
              ))}
            </>
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
