import { FileSearchIcon } from "lucide-react"
import { useState } from "react"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from "../../../../components/ui/attachment"
import FileActions from "./FileActions"

export default function FileItem({
  text,
  date,
  icon,
}: {
  text: string
  date: string
  icon: string
}) {
  const [deleted, setDeleted] = useState(false)

  if (deleted) {
    return null
  }

  return (
    <Attachment className="w-full">
      <AttachmentMedia>
        <FileSearchIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>{text}</AttachmentTitle>
        <AttachmentDescription className="flex flex-row">
          {date} · {icon}
        </AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction size="icon" className="text-muted-foreground">
          <FileActions fileName={text} onDelete={() => setDeleted(true)} />
        </AttachmentAction>
      </AttachmentActions>
      <AttachmentTrigger />
    </Attachment>
  )
}
