import { ImagePlusIcon, XIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from "~/components/ui/attachment"
import { Button } from "~/components/ui/button"
import { Field, FieldDescription, FieldTitle } from "~/components/ui/field"
import {
  IMAGE_ACCEPT,
  MAX_IMAGES_PER_UPLOAD,
  formatBytes,
  validateImageFiles,
} from "~/lib/image-upload"
import { toastError } from "~/lib/toast"

export default function PostAttachments({
  files,
  onChange,
  disabled = false,
}: {
  files: File[]
  onChange: (files: File[]) => void
  disabled?: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [previews, setPreviews] = useState<string[]>([])

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file))
    setPreviews(urls)
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [files])

  function handleSelect(selected: FileList | null) {
    if (!selected || selected.length === 0) return
    const incoming = Array.from(selected)
    const validation = validateImageFiles(incoming, {
      existingCount: files.length,
    })

    if (validation.error) {
      toastError({
        title: "Could not add image",
        description: validation.error,
      })
    }

    if (validation.validFiles.length > 0) {
      onChange([...files, ...validation.validFiles])
    }

    if (inputRef.current) {
      inputRef.current.value = ""
    }
  }

  return (
    <Field className="gap-2">
      <div className="flex items-center justify-between gap-2">
        <FieldTitle>Attachments</FieldTitle>
        <span className="text-xs text-muted-foreground">
          {files.length} / {MAX_IMAGES_PER_UPLOAD} images · max 2 MB each
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        multiple
        className="hidden"
        disabled={disabled}
        onChange={(event) => handleSelect(event.target.files)}
      />

      <div className="flex max-w-full flex-col items-start gap-2">
        <Button
          className="text-muted-foreground"
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled || files.length >= MAX_IMAGES_PER_UPLOAD}
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlusIcon />
          {/* Add images */}
        </Button>

        {files.length > 0 && (
          <AttachmentGroup className="max-w-full min-w-0 flex-1">
            {files.map((file, index) => (
              <Attachment
                key={`${file.name}-${file.lastModified}-${index}`}
                size="sm"
                state="idle"
                className="min-w-48"
              >
                {previews[index] && (
                  <AttachmentMedia variant="image">
                    <img src={previews[index]} alt={file.name} />
                  </AttachmentMedia>
                )}
                <AttachmentContent>
                  <AttachmentTitle>{file.name}</AttachmentTitle>
                  <AttachmentDescription>
                    {formatBytes(file.size)}
                  </AttachmentDescription>
                </AttachmentContent>
                <AttachmentActions>
                  <AttachmentAction
                    aria-label={`Remove ${file.name}`}
                    disabled={disabled}
                    onClick={() =>
                      onChange(files.filter((_, i) => i !== index))
                    }
                  >
                    <XIcon />
                  </AttachmentAction>
                </AttachmentActions>
              </Attachment>
            ))}
          </AttachmentGroup>
        )}
      </div>

      <FieldDescription>
        Images are uploaded when you publish. Up to {MAX_IMAGES_PER_UPLOAD}{" "}
        images, 2 MB each.
      </FieldDescription>
    </Field>
  )
}
