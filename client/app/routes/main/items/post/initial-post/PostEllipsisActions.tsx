import {
  EllipsisIcon,
  FlagIcon,
  TrashIcon,
  UserPlus2Icon,
} from "lucide-react"
import { useEffect, useState } from "react"
import {
  useFollowUserMutation,
  useUnfollowUserMutation,
} from "~/api/users"
import { Button } from "~/components/ui/button"
import { setSelectedId } from "~/features/selection/selection-slice"
import { useDialog } from "~/hooks/use-dialog"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError, toastSuccess } from "~/lib/toast"
import { useAppDispatch } from "~/store/hooks"
import type { IconActionItem } from "~/types"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../../../components/ui/dropdown-menu"

type PostEllipsisActionsProps = {
  isOwner?: boolean
  postId: string
  authorId?: string
  authorIsFollowing?: boolean
  authorIsRequested?: boolean
}

export default function PostEllipsisActions({
  isOwner = false,
  postId,
  authorId,
  authorIsFollowing = false,
  authorIsRequested = false,
}: PostEllipsisActionsProps) {
  const dispatch = useAppDispatch()
  const deleteDialog = useDialog("deletePost")
  const reportPostDialog = useDialog("reportPost")
  const [followUser, { isLoading: following }] = useFollowUserMutation()
  const [unfollowUser, { isLoading: unfollowing }] = useUnfollowUserMutation()
  const [followState, setFollowState] = useState({
    isFollowing: authorIsFollowing,
    isRequested: !authorIsFollowing && authorIsRequested,
  })

  useEffect(() => {
    setFollowState({
      isFollowing: authorIsFollowing,
      isRequested: !authorIsFollowing && authorIsRequested,
    })
  }, [authorId, authorIsFollowing, authorIsRequested])

  const followLabel = followState.isFollowing
    ? "Following"
    : followState.isRequested
      ? "Requested"
      : "Follow"

  function handleFollow() {
    if (!authorId) return

    const wasFollowingOrRequested =
      followState.isFollowing || followState.isRequested

    void (wasFollowingOrRequested
      ? unfollowUser(authorId).unwrap()
      : followUser(authorId).unwrap()
    )
      .then(result => {
        if (wasFollowingOrRequested) {
          setFollowState({ isFollowing: false, isRequested: false })
          toastSuccess({ title: "Unfollowed user" })
          return
        }

        const requested = Boolean(
          "requested" in result
            ? result.requested ?? result.isRequested
            : result.isRequested
        )
        setFollowState({
          isFollowing: !requested && Boolean(result.isFollowing),
          isRequested: requested,
        })
        toastSuccess({
          title: requested ? "Follow request sent" : "Following user",
        })
      })
      .catch(error =>
        toastError({
          title: wasFollowingOrRequested
            ? "Could not unfollow"
            : "Could not follow",
          description: getApiErrorMessage(error),
        })
      )
  }

  function selectPost() {
    dispatch(setSelectedId({ type: "post", id: postId }))
  }

  const items: IconActionItem[] = [
    {
      label: followLabel,
      icon: UserPlus2Icon,
      disabled: !authorId || following || unfollowing,
      onClick: handleFollow,
    },
    {
      label: "Report",
      icon: FlagIcon,
      onClick: () => {
        selectPost()
        reportPostDialog.open()
      },
    },
  ]

  const ownerItems: IconActionItem[] = [
    {
      label: "Delete",
      icon: TrashIcon,
      variant: "destructive",
      onClick: () => {
        selectPost()
        deleteDialog.open()
      },
    },
  ]
  const actions = isOwner ? ownerItems : items

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button
          variant="ghost"
          className="text-muted-foreground"
          size="icon"
          aria-label="Post actions"
        >
          <EllipsisIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-32 text-muted-foreground">
        <DropdownMenuGroup>
          {actions.map((item) => {
            return (
              <DropdownMenuItem
                key={item.label}
                onClick={item.onClick}
                variant={item.variant}
                disabled={item.disabled}
              >
                <item.icon />
                {item.label}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
