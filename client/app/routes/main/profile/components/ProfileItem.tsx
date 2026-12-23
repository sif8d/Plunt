import { cn } from "cn"
import { EyeIcon, User2Icon } from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router"

import { useCreateDirectChatMutation } from "~/api/chat"
import { useFollowUserMutation, useUnfollowUserMutation } from "~/api/users"
import MentionText from "~/components/mention-text"
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "~/components/ui/avatar"
import { Button } from "~/components/ui/button"
import { ButtonToolTip } from "~/components/ui/button-tooltip"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { Item, ItemTitle } from "~/components/ui/item"
import { Separator } from "~/components/ui/separator"
import { Spinner } from "~/components/ui/spinner"
import { getApiErrorMessage } from "~/lib/api-error"
import { toastError } from "~/lib/toast"
import AboutProfileDialog from "./AboutProfileDialog"
import FollowersDialog from "./FollowersDialog"
import ProfileEllipsisActions from "./ProfileEllipsisActions"

type ProfileItemProps = {
  name: string
  username: string
  avatar: string
  bio: string
  gender?: string | null
  hideGender?: boolean
  age?: number | null
  hideAge?: boolean
  isSelf: boolean
  isPrivate: boolean
  postsCount: number
  followersCount: number
  followingCount: number
  createdAt: string
  country: string
  formerUsernamesCount: number
  userId?: string
  isFollowing?: boolean
  isRequested?: boolean
  canMessage?: boolean
  isPreview?: boolean
  onTogglePreview?: () => void
}

export default function ProfileItem({
  name,
  username,
  avatar,
  bio,
  gender,
  hideGender = false,
  age,
  hideAge = false,
  isSelf,
  isPrivate,
  postsCount,
  followersCount,
  followingCount,
  createdAt,
  country,
  formerUsernamesCount,
  userId,
  isFollowing = false,
  isRequested = false,
  canMessage = false,
  isPreview = false,
  onTogglePreview,
}: ProfileItemProps) {
  const navigate = useNavigate()
  const [followUser, { isLoading: following }] = useFollowUserMutation()
  const [unfollowUser, { isLoading: unfollowing }] = useUnfollowUserMutation()
  const [createDirectChat, { isLoading: startingChat }] =
    useCreateDirectChatMutation()
  const [followState, setFollowState] = useState({
    isFollowing,
    isRequested: !isFollowing && isRequested,
  })
  const busy = following || unfollowing

  useEffect(() => {
    setFollowState({
      isFollowing,
      isRequested: !isFollowing && isRequested,
    })
  }, [userId, isFollowing, isRequested])

  async function handleFollow() {
    if (!userId) return
    try {
      if (followState.isFollowing || followState.isRequested) {
        await unfollowUser(userId).unwrap()
        setFollowState({ isFollowing: false, isRequested: false })
      } else {
        const result = await followUser(userId).unwrap()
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

  async function handleMessage() {
    if (!userId) return
    try {
      const chat = await createDirectChat(userId).unwrap()
      navigate(`/chat?chatId=${chat.id}`)
    } catch (error) {
      toastError({
        title: "Could not start chat",
        description: getApiErrorMessage(error),
      })
    }
  }

  const genderBorderClass =
    !hideGender && gender === "female"
      ? "border-2 border-pink-500"
      : !hideGender && gender === "male"
        ? "border-2 border-blue-500"
        : ""

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex w-full min-w-0 items-center justify-between">
          <CardTitle className="min-w-0 truncate">
            <AboutProfileDialog
              username={username}
              avatar={avatar}
              createdAt={createdAt}
              country={country}
              formerUsernamesCount={formerUsernamesCount}
            >
              <button
                type="button"
                className="max-w-full truncate text-left hover:underline"
              >
                @{username}
              </button>
            </AboutProfileDialog>
          </CardTitle>
          {onTogglePreview && (
            <ButtonToolTip
              content={
                isPreview ? "Back to your profile" : "View as others see it"
              }
            >
              <Button
                type="button"
                variant={isPreview ? "secondary" : "ghost"}
                size="icon-sm"
                className="text-muted-foreground"
                aria-label={
                  isPreview ? "Back to your profile" : "View profile as others"
                }
                aria-pressed={isPreview}
                onClick={onTogglePreview}
              >
                {isPreview ? <User2Icon /> : <EyeIcon />}
              </Button>
            </ButtonToolTip>
          )}
        </div>
        {!isSelf && !isPreview && userId && (
          <ProfileEllipsisActions userId={userId} />
        )}
      </CardHeader>
      <Separator />
      <CardContent>
        <div className="flex flex-row items-center gap-4">
          <Avatar className={cn("size-20", genderBorderClass)}>
            <AvatarImage src={avatar} />
            <AvatarFallback>
              <User2Icon className="text-muted-foreground" />
            </AvatarFallback>
            <AvatarBadge className="bg-green-600 dark:bg-green-800" />
          </Avatar>
          <div className="w-full max-w-full">
            <h2 className="max-w-3/4 truncate text-xl">{name}</h2>
            {!hideAge && typeof age === "number" ? (
              <span className="text-sm text-muted-foreground">{age} years</span>
            ) : null}
          </div>
        </div>

        <Item className="px-0">
          <span className="wrap-break-word">
            <MentionText text={bio} />
          </span>
        </Item>

        <div className="flex flex-row items-center gap-4 px-0">
          <Item className="w-fit px-0">
            <ItemTitle>
              <span>{postsCount.toLocaleString()}</span>
              <span className="text-muted-foreground">Posts</span>
            </ItemTitle>
          </Item>
          <FollowersDialog
            value="Followers"
            username={username}
            isSelf={isSelf && !isPreview}
          >
            <Button size="lg" variant="link" className="px-0">
              <span>{followersCount.toLocaleString()}</span>
              <span className="text-muted-foreground">Followers</span>
            </Button>
          </FollowersDialog>
          <FollowersDialog
            value="Following"
            username={username}
            isSelf={isSelf && !isPreview}
          >
            <Button size="lg" variant="link" className="px-0">
              <span>{followingCount.toLocaleString()}</span>
              <span className="text-muted-foreground">Following</span>
            </Button>
          </FollowersDialog>
        </div>
      </CardContent>
      <CardFooter>
        {isSelf && !isPreview ? (
          <Link className="w-full" to="/settings?section=profile">
            <Button className="w-full" variant="outline">
              Edit profile
            </Button>
          </Link>
        ) : (
          <div className="flex w-full gap-2">
            {canMessage && (
              <Button
                className="flex-1"
                variant="outline"
                disabled={isPreview || !userId || startingChat}
                onClick={() => void handleMessage()}
              >
                {startingChat && !isPreview ? <Spinner /> : null}
                Message
              </Button>
            )}
            <Button
              className="flex-1"
              variant={
                followState.isFollowing || followState.isRequested
                  ? "outline"
                  : "default"
              }
              disabled={isPreview || !userId || busy}
              onClick={() => void handleFollow()}
            >
              {busy && !isPreview ? <Spinner /> : null}
              {followState.isFollowing
                ? "Following"
                : followState.isRequested
                  ? "Requested"
                  : "Follow"}
            </Button>
          </div>
        )}
      </CardFooter>
    </Card>
  )
}
