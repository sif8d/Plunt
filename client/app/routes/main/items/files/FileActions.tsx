import { DownloadIcon, EllipsisIcon, TrashIcon } from "lucide-react"

import { Button } from "../../../../components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../../components/ui/dropdown-menu"
import { setSelectedId } from "~/features/selection/selection-slice"
import { useDialog } from "~/hooks/use-dialog"
import { useAppDispatch } from "~/store/hooks"
import DeleteFileDialog from "./DeleteFileDialog"

type FileActionsProps = {
  fileName?: string
  onDelete?: () => void
}

export default function FileActions({ fileName, onDelete }: FileActionsProps) {
  const dispatch = useAppDispatch()
  const deleteDialog = useDialog("deleteFile", { entityId: fileName })

  function handleDelete() {
    dispatch(setSelectedId({ type: "file", id: fileName ?? null }))
    deleteDialog.open()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button
          variant="outline"
          className="border-none bg-transparent text-muted-foreground"
          size="icon-xs"
        >
          <EllipsisIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-32">
        <DropdownMenuGroup>
          <DropdownMenuItem className="text-muted-foreground">
            <DownloadIcon />
            Download
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onClick={handleDelete}>
            <TrashIcon />
            Delete
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>

      <DeleteFileDialog
        open={deleteDialog.isOpen}
        onOpenChange={deleteDialog.setOpen}
        fileName={fileName}
        onConfirm={onDelete}
      />
    </DropdownMenu>
  )
}
