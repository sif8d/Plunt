import { CheckIcon, ImagePlusIcon, SendIcon, XIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { useSendMessageMutation, useUpdateMessageMutation } from "~/api/chat"
import {
  useDeleteMediaMutation,
  useUploadMediaMutation,
} from "~/api/media"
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
import {
  InputGroupAddon,
  InputGroupTextarea,
} from "~/components/ui/input-group"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "~/components/ui/item"
import { Spinner } from "~/components/ui/spinner"
import { getApiErrorMessage } from "~/lib/api-error"
import {
  IMAGE_ACCEPT,
  MAX_IMAGES_PER_UPLOAD,
  formatBytes,
  validateImageFiles,
} from "~/lib/image-upload"
import { emitRealtime } from "~/lib/realtime-client"
import { toastError } from "~/lib/toast"
import { useChatComposer } from "./ChatComposerContext"

export default function ChatFooter({ chatId }: { chatId: string }) {
  const [message, setMessage] = useState("")
  const [attachments, setAttachments] = useState<File[]>([])
  const [attachmentPreviews, setAttachmentPreviews] = useState<string[]>([])
  const { composer, clearComposer } = useChatComposer()
  const isEditing = composer?.type === "edit"
  const isReplying = composer?.type === "reply"
  const [sendMessage, { isLoading: sending }] = useSendMessageMutation()
  const [updateMessage, { isLoading: updating }] = useUpdateMessageMutation()
  const [uploadMedia, { isLoading: uploading }] = useUploadMediaMutation()
  const [deleteMedia] = useDeleteMediaMutation()
  const typingTimeout = useRef<number | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const busy = sending || updating || uploading

  useEffect(() => {
    if (!composer) return
    if (composer.type === "edit") {
      setMessage(composer.message)
    }
  }, [composer])

  useEffect(() => {
    if (!isEditing) return
    setAttachments(current => (current.length > 0 ? [] : current))
  }, [isEditing])

  useEffect(() => {
    const urls = attachments.map(file => URL.createObjectURL(file))
    setAttachmentPreviews(urls)
    return () => {
      urls.forEach(url => URL.revokeObjectURL(url))
    }
  }, [attachments])

  useEffect(() => {
    return () => {
      if (typingTimeout.current) {
        window.clearTimeout(typingTimeout.current)
      }
      emitRealtime("chat:typing", { chatId, isTyping: false })
    }
  }, [chatId])

  function emitTyping(isTyping: boolean) {
    emitRealtime("chat:typing", { chatId, isTyping })
  }

  function handleMessageChange(value: string) {
    setMessage(value)
    emitTyping(value.trim().length > 0)

    if (typingTimeout.current) {
      window.clearTimeout(typingTimeout.current)
    }

    if (value.trim().length > 0) {
      typingTimeout.current = window.setTimeout(() => {
        emitTyping(false)
      }, 2500)
    }
  }

  function handleSelectAttachments(selected: FileList | null) {
    if (!selected || selected.length === 0) return

    const validation = validateImageFiles(Array.from(selected), {
      existingCount: attachments.length,
    })

    if (validation.error) {
      toastError({
        title: "Could not attach image",
        description: validation.error,
      })
    }

    if (validation.validFiles.length > 0) {
      setAttachments(current => [...current, ...validation.validFiles])
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  function handleCancelComposer() {
    clearComposer()
    if (isEditing) {
      setMessage("")
    }
  }

  async function handleSubmit() {
    const text = message.trim()

    if (busy) return
    if (isEditing ? !text : !text && attachments.length === 0) return

    let uploadedUrls: string[] = []

    try {
      if (isEditing) {
        if (!composer?.messageId) {
          toastError({ title: "Could not edit message" })
          return
        }
        await updateMessage({
          messageId: composer.messageId,
          chatId,
          body: { body: text },
        }).unwrap()
      } else {
        if (attachments.length > 0) {
          const uploadResult = await uploadMedia({
            kind: "chat",
            files: attachments,
          }).unwrap()
          uploadedUrls = uploadResult.files.map(file => file.url)
        }

        await sendMessage({
          chatId,
          body: {
            body: text,
            attachments: uploadedUrls,
            ...(isReplying && composer?.messageId
              ? { replyTo: composer.messageId }
              : {}),
          },
        }).unwrap()
      }

      setMessage("")
      setAttachments([])
      clearComposer()
      emitTyping(false)
    } catch (error) {
      if (uploadedUrls.length > 0) {
        void deleteMedia({ urls: uploadedUrls }).catch(() => {})
      }
      toastError({
        title: isEditing ? "Could not edit message" : "Could not send message",
        description: getApiErrorMessage(error),
      })
    }
  }

  const canSend = isEditing
    ? message.trim().length > 0
    : message.trim().length > 0 || attachments.length > 0

  return (
    <div className="flex w-full max-w-full min-w-0 shrink-0 flex-col gap-2 p-3 pt-0 sm:p-4 sm:pt-0">
      {composer && (
        <div className="flex max-w-full items-center justify-between gap-3 rounded-2xl border px-4 py-2">
          <Item className="p-0">
            <ItemContent>
              <ItemTitle>
                {isEditing
                  ? "Editing message"
                  : composer.senderName
                    ? `Replying to ${composer.senderName}`
                    : "Replying to message"}
              </ItemTitle>
              <ItemDescription className="line-clamp-1">
                {composer.message || "Attachment"}
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Cancel"
                className="text-muted-foreground"
                onClick={handleCancelComposer}
              >
                <XIcon />
              </Button>
            </ItemActions>
          </Item>
        </div>
      )}

      {!isEditing && attachments.length > 0 && (
        <AttachmentGroup className="max-w-full">
          {attachments.map((file, index) => (
            <Attachment
              key={`${file.name}-${file.lastModified}-${index}`}
              size="sm"
              state="idle"
              className="min-w-48"
            >
              {attachmentPreviews[index] && (
                <AttachmentMedia variant="image">
                  <img src={attachmentPreviews[index]} alt={file.name} />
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
                  disabled={busy}
                  onClick={() =>
                    setAttachments(current =>
                      current.filter((_, itemIndex) => itemIndex !== index)
                    )
                  }
                >
                  <XIcon />
                </AttachmentAction>
              </AttachmentActions>
            </Attachment>
          ))}
        </AttachmentGroup>
      )}

      <div className="flex min-h-fit w-full flex-row items-end rounded-4xl border bg-secondary">
        <input
          ref={fileInputRef}
          type="file"
          accept={IMAGE_ACCEPT}
          multiple
          className="hidden"
          disabled={busy || isEditing}
          onChange={event => handleSelectAttachments(event.target.files)}
        />
        <InputGroupTextarea
          className="my-auto max-h-64 min-h-8 scrollbar-thin scrollbar-thumb-border"
          placeholder={
            isEditing
              ? "Edit your message..."
              : attachments.length > 0
                ? "Add a caption..."
                : "Type something..."
          }
          value={message}
          onChange={event => handleMessageChange(event.target.value)}
          onKeyDown={event => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault()
              void handleSubmit()
            }
          }}
        />
        <InputGroupAddon align="inline-end" className="flex items-center gap-1">
          {!isEditing && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Attach images"
              disabled={
                busy || attachments.length >= MAX_IMAGES_PER_UPLOAD
              }
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlusIcon />
            </Button>
          )}
          <Button
            variant="default"
            size="icon-sm"
            aria-label={isEditing ? "Save changes" : "Send message"}
            disabled={!canSend || busy}
            onClick={() => void handleSubmit()}
          >
            {busy ? <Spinner /> : isEditing ? <CheckIcon /> : <SendIcon />}
          </Button>
        </InputGroupAddon>
      </div>
    </div>
  )
}
