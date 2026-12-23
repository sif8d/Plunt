import { useState } from "react"

import { useDeleteMediaMutation, useUploadMediaMutation } from "~/api/media"
import { useCreatePostMutation } from "~/api/posts"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "~/components/ui/input-group"
import { Spinner } from "~/components/ui/spinner"
import { useDialog } from "~/hooks/use-dialog"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"
import { Button } from "../../../../../components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../../../components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "../../../../../components/ui/field"
import AdvancedSettings from "./AdvancedSettings"
import { DescriptionEditor } from "./DescriptionEditor"
import PostAttachments from "./PostAttachments"

export function CreatePostDialog() {
  const dialog = useDialog("createPost")
  const [title, setTitle] = useState("")
  const [titleTouched, setTitleTouched] = useState(false)
  const [description, setDescription] = useState<string>("")
  const [attachments, setAttachments] = useState<File[]>([])
  const [visibility, setVisibility] = useState<
    "public" | "followers" | "private"
  >("public")
  const [commentsEnabled, setCommentsEnabled] = useState(true)
  const [savingEnabled, setSavingEnabled] = useState(true)
  const [createPost, { isLoading }] = useCreatePostMutation()
  const [uploadMedia, { isLoading: uploading }] = useUploadMediaMutation()
  const [deleteMedia] = useDeleteMediaMutation()
  const busy = isLoading || uploading

  async function handleCreate() {
    const trimmedTitle = title.trim()
    const trimmedDescription = description.trim()
    const hasContent = trimmedDescription.length > 0 || attachments.length > 0

    if (!trimmedTitle || !hasContent) {
      return
    }

    let uploadedUrls: string[] = []

    try {
      if (attachments.length > 0) {
        const uploadResult = await uploadMedia({
          kind: "posts",
          files: attachments,
        }).unwrap()
        uploadedUrls = uploadResult.files.map((file) => file.url)
      }

      await createPost({
        title: trimmedTitle,
        body: trimmedDescription,
        media: uploadedUrls,
        visibility,
        commentsEnabled,
        savingEnabled,
      }).unwrap()

      toastSuccess({
        title: "Post published",
        description: "Your post is now visible to the community.",
      })
      setAttachments([])
      dialog.close()
    } catch (error) {
      if (uploadedUrls.length > 0) {
        void deleteMedia({ urls: uploadedUrls }).catch(() => {})
      }
      toastError({
        title: "Could not publish post",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Dialog
      open={dialog.isOpen}
      onOpenChange={(nextOpen) => {
        dialog.setOpen(nextOpen)

        if (!nextOpen) {
          setTitle("")
          setTitleTouched(false)
          setDescription("")
          setAttachments([])
          setVisibility("public")
          setCommentsEnabled(true)
          setSavingEnabled(true)
        }
      }}
    >
      <DialogContent className="w-[calc(100vw-2rem)] overflow-auto px-0 sm:w-auto sm:min-w-xl">
        <DialogHeader className="px-6">
          <DialogTitle>Create post</DialogTitle>
        </DialogHeader>
        <div className="max-h-120 scroll-fade scrollbar-thin scrollbar-thumb-border overflow-auto px-6">
          <FieldGroup className="gap-4">
            <Field className="gap-1">
              <FieldLabel htmlFor="input-post-title">
                Title <span className="text-destructive">*</span>
              </FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="input-post-title"
                  placeholder="What's your post about?"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  onBlur={() => setTitleTouched(true)}
                  aria-describedby="post-title-description"
                  required
                />
                <InputGroupAddon align="inline-end">
                  {title.length} / 50
                </InputGroupAddon>
              </InputGroup>
              <FieldDescription
                id="post-title-description"
                error={
                  titleTouched && !title.trim()
                    ? "Enter a title for your post."
                    : undefined
                }
              >
                Add a short title so people know what your post is about.
              </FieldDescription>
            </Field>
            <Field className="max-h-90 gap-1">
              <FieldLabel htmlFor="update-bio">Description</FieldLabel>
              <InputGroup className="max-h-74 grow">
                <DescriptionEditor
                  id="update-bio"
                  value={description}
                  onChange={setDescription}
                />
                <InputGroupAddon align="block-end" />
              </InputGroup>
            </Field>
            <PostAttachments
              files={attachments}
              onChange={setAttachments}
              disabled={busy}
            />
            <AdvancedSettings
              visibility={visibility}
              onVisibilityChange={setVisibility}
              commentsEnabled={commentsEnabled}
              onCommentsEnabledChange={setCommentsEnabled}
              savingEnabled={savingEnabled}
              onSavingEnabledChange={setSavingEnabled}
            />
          </FieldGroup>
        </div>
        <DialogFooter className="px-6">
          <DialogClose>
            <Button variant="outline" className="">
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="button"
            disabled={
              !title.trim() ||
              (!description.trim() && attachments.length === 0) ||
              title.length > 50 ||
              busy
            }
            onClick={() => void handleCreate()}
          >
            {busy ? <Spinner /> : null}
            {uploading ? "Uploading..." : "Post"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
