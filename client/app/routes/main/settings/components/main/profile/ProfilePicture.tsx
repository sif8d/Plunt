import { TrashIcon, Upload, User2Icon } from "lucide-react"
import { useRef } from "react"

import {
  useDeleteAvatarMutation,
  useUploadAvatarMutation,
} from "~/api/media"
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar"
import { Button } from "~/components/ui/button"
import { ButtonToolTip } from "~/components/ui/button-tooltip"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { Spinner } from "~/components/ui/spinner"
import { updateUser } from "~/features/auth/auth-slice"
import { getApiErrorMessage } from "~/lib/api-error"
import { IMAGE_ACCEPT, validateImageFiles } from "~/lib/image-upload"
import { toastError, toastSuccess } from "~/lib/toast"
import { useAppDispatch, useAppSelector } from "~/store/hooks"

export default function ProfilePicture() {
  const dispatch = useAppDispatch()
  const user = useAppSelector(state => state.auth.user)
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploadAvatar, { isLoading: uploading }] = useUploadAvatarMutation()
  const [deleteAvatar, { isLoading: deleting }] = useDeleteAvatarMutation()
  const busy = uploading || deleting

  async function handleSelect(selected: FileList | null) {
    const file = selected?.[0]

    if (inputRef.current) {
      inputRef.current.value = ""
    }

    if (!file) return

    const validation = validateImageFiles([file], { maxFiles: 1 })
    if (validation.error || validation.validFiles.length === 0) {
      toastError({
        title: "Could not upload profile picture",
        description:
          validation.error ?? "Select a JPEG, PNG, WebP, GIF, or AVIF image.",
      })
      return
    }

    try {
      const result = await uploadAvatar(validation.validFiles[0]).unwrap()
      dispatch(updateUser({ avatar: result.avatar }))
      toastSuccess({
        title: "Profile picture updated",
        description: "Your new profile picture is now visible.",
      })
    } catch (error) {
      toastError({
        title: "Could not upload profile picture",
        description: getApiErrorMessage(error),
      })
    }
  }

  async function handleRemove() {
    if (!user?.avatar || busy) return

    try {
      const result = await deleteAvatar().unwrap()
      dispatch(updateUser({ avatar: result.avatar }))
      toastSuccess({
        title: "Profile picture removed",
        description: "Your avatar has been cleared.",
      })
    } catch (error) {
      toastError({
        title: "Could not remove profile picture",
        description: getApiErrorMessage(error),
      })
    }
  }

  return (
    <Card className="w-full shadow-none">
      <CardHeader>
        <CardTitle>Profile picture</CardTitle>
      </CardHeader>
      <CardContent className="flex w-full flex-col items-center justify-center gap-2">
        <Avatar className="size-28">
          <AvatarImage src={user?.avatar} />
          <AvatarFallback>
            <User2Icon className="text-muted-foreground" />
          </AvatarFallback>
        </Avatar>
        <input
          ref={inputRef}
          type="file"
          accept={IMAGE_ACCEPT}
          className="hidden"
          disabled={busy}
          onChange={event => void handleSelect(event.target.files)}
        />
        <div className="flex flex-row gap-1">
          <ButtonToolTip
            content={
              busy && uploading
                ? "Uploading profile picture..."
                : "Upload profile picture"
            }
          >
            <Button
              size="icon"
              variant="outline"
              disabled={busy}
              className="text-muted-foreground"
              aria-label="Upload profile picture"
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? <Spinner /> : <Upload />}
            </Button>
          </ButtonToolTip>
          <ButtonToolTip
            content={!user?.avatar ? "No profile picture to remove" : "Remove profile picture"}
          >
            <Button
              size="icon"
              variant="destructive"
              disabled={busy || !user?.avatar}
              aria-label="Remove profile picture"
              onClick={() => void handleRemove()}
            >
              {deleting ? <Spinner /> : <TrashIcon />}
            </Button>
          </ButtonToolTip>
        </div>
        <p className="text-xs text-muted-foreground">
          JPEG, PNG, WebP, GIF, or AVIF · max 2 MB · resized to 512×512
        </p>
      </CardContent>
    </Card>
  )
}
