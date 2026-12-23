import { User2Icon, XIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { Link } from "react-router"

import { useFollowUserMutation, useUnfollowUserMutation } from "~/api/users"
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar"
import { Button } from "~/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "~/components/ui/item"
import { Spinner } from "~/components/ui/spinner"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError } from "~/lib/toast"
import { useAppSelector } from "~/store/hooks"

export default function UserItem({
  id,
  name,
  username,
  avatar,
  isFollowing = false,
  isRequested = false,
  onRemove,
  removeDisabled = false,
  removing = false,
}: {
  id?: string
  name?: string
  username: string
  avatar: string
  isFollowing?: boolean
  isRequested?: boolean
  onRemove?: () => void
  removeDisabled?: boolean
  removing?: boolean
}) {
  const currentUserId = useAppSelector((state) => state.auth.user?.id)
  const [followUser, { isLoading: following }] = useFollowUserMutation()
  const [unfollowUser, { isLoading: unfollowing }] = useUnfollowUserMutation()
  const [followState, setFollowState] = useState({
    isFollowing,
    isRequested: !isFollowing && isRequested,
  })
  const isSelf = Boolean(id && currentUserId && id === currentUserId)
  const busy = following || unfollowing

  useEffect(() => {
    setFollowState({
      isFollowing,
      isRequested: !isFollowing && isRequested,
    })
  }, [id, isFollowing, isRequested])

  async function handleFollow() {
    const targetId = id
    if (!targetId) return

    try {
      if (followState.isFollowing || followState.isRequested) {
        await unfollowUser(targetId).unwrap()
        setFollowState({ isFollowing: false, isRequested: false })
      } else {
        const result = await followUser(targetId).unwrap()
        const requested = Boolean(result.requested ?? result.isRequested)
        setFollowState({
          isFollowing: !requested && Boolean(result.isFollowing),
          isRequested: requested,
        })
      }
    } catch (error) {
      toastError({
        title:
          followState.isFollowing || followState.isRequested
            ? "Could not unfollow"
            : "Could not follow",
        description: getApiErrorMessage(error),
      })
    }
  }

  const label = followState.isFollowing
    ? "Following"
    : followState.isRequested
      ? "Requested"
      : "Follow"

  return (
    <Item key={id ?? username} variant="outline">
      <ItemMedia>
        <Avatar>
          <AvatarImage src={avatar} />
          <AvatarFallback>
            <User2Icon size={18} />
          </AvatarFallback>
        </Avatar>
      </ItemMedia>
      <ItemContent className="gap-1">
        <ItemTitle>
          <Link
            to={`/profile?username=${encodeURIComponent(username)}`}
            className="hover:underline"
          >
            {name || username}
          </Link>
        </ItemTitle>
        <span className="text-xs text-muted-foreground">@{username}</span>
      </ItemContent>
      {(!isSelf && id) || onRemove ? (
        <ItemActions>
          {!isSelf && id && (
            <Button
              variant={
                followState.isFollowing || followState.isRequested
                  ? "outline"
                  : "default"
              }

              disabled={busy}
              onClick={() => void handleFollow()}
            >
              {busy ? <Spinner /> : null}
              {label}
            </Button>
          )}
          {onRemove && (
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground"
              disabled={removeDisabled || removing}
              onClick={onRemove}
            >
              {removing ? <Spinner /> : <XIcon />}
            </Button>
          )}
        </ItemActions>
      ) : null}
    </Item>
  )
}
