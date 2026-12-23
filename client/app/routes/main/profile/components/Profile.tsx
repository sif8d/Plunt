import { useEffect, useState } from "react"
import { useSearchParams } from "react-router"

import { useGetProfileQuery, useGetPublicProfileQuery } from "~/api/users"
import { Card, CardDescription } from "~/components/ui/card"
import { Spinner } from "~/components/ui/spinner"
import { useAccumulatedItems } from "~/hooks/use-accumulated-items"
import { getApiErrorMessage } from "~/lib/api-error"
import { appUi } from "~/lib/ui"
import { useAppSelector } from "~/store/hooks"
import type { ProfilePostOrder } from "~/types"
import FallbackSpinner from "../../items/fallback/Spinner"
import ProfileItem from "./ProfileItem"
import ProfilePosts from "./ProfilePosts"

export default function Profile() {
  const [searchParams] = useSearchParams()
  const authUser = useAppSelector((state) => state.auth.user)
  const [previewAsPublic, setPreviewAsPublic] = useState(false)
  const [page, setPage] = useState(1)
  const [viewKey, setViewKey] = useState(0)
  const [sort, setSort] = useState<ProfilePostOrder>("newest")
  const ownUsername = authUser?.username?.trim().toLowerCase() ?? ""
  const searchedUsername = searchParams.get("username")?.trim().toLowerCase()
  const isSelf = !searchedUsername || searchedUsername === ownUsername
  const showOwnProfile = isSelf && !previewAsPublic
  const publicUsername = searchedUsername ?? ownUsername

  useEffect(() => {
    setPreviewAsPublic(false)
  }, [searchedUsername, ownUsername])

  useEffect(() => {
    setSort("newest")
  }, [searchedUsername, ownUsername])

  useEffect(() => {
    setPage(1)
    setViewKey((current) => current + 1)
  }, [searchedUsername, ownUsername, previewAsPublic])

  function handleSortChange(nextSort: ProfilePostOrder) {
    setSort(nextSort)
    setPage(1)
    setViewKey((current) => current + 1)
  }

  const ownQuery = useGetProfileQuery(
    { page, limit: 20, order: sort },
    { skip: !showOwnProfile }
  )
  const publicQuery = useGetPublicProfileQuery(
    {
      username: publicUsername,
      page,
      limit: 20,
      order: sort,
    },
    { skip: showOwnProfile || !publicUsername }
  )
  const [lastOwnData, setLastOwnData] = useState(ownQuery.data)
  const [lastPublicData, setLastPublicData] = useState<{
    username: string
    data: NonNullable<typeof publicQuery.data>
  } | null>(null)

  useEffect(() => {
    if (ownQuery.data) setLastOwnData(ownQuery.data)
  }, [ownQuery.data])

  useEffect(() => {
    if (publicQuery.data) {
      setLastPublicData({ username: publicUsername, data: publicQuery.data })
    }
  }, [publicQuery.data, publicUsername])

  const ownData = ownQuery.data ?? lastOwnData
  const publicData =
    publicQuery.data ??
    (lastPublicData?.username === publicUsername
      ? lastPublicData.data
      : undefined)

  const ownPosts = useAccumulatedItems(
    showOwnProfile ? ownQuery.currentData?.profile.posts : undefined,
    page,
    `own:${ownUsername}:${viewKey}:${sort}`
  )
  const publicPosts = useAccumulatedItems(
    !showOwnProfile ? publicQuery.currentData?.posts?.items : undefined,
    page,
    `public:${publicUsername}:${viewKey}:${sort}`
  )

  const activeLoading = showOwnProfile ? ownQuery.isLoading : publicQuery.isLoading
  const activePosts = showOwnProfile ? ownPosts : publicPosts

  if (activeLoading && activePosts.length === 0) {
    return (
      <div className={appUi("page", "flex h-full flex-col items-center gap-4")}>
        <FallbackSpinner />
      </div>
    )
  }

  if (showOwnProfile && ownData) {
    const profile = ownData.profile

    return (
      <div className={appUi("page", "flex flex-col items-center gap-4")}>
        <ProfileItem
          name={profile.name}
          username={profile.username}
          avatar={profile.avatar}
          bio={profile.bio}
          gender={profile.gender}
          hideGender={profile.hideGender}
          age={profile.age}
          hideAge={profile.hideAge}
          isSelf
          isPrivate={false}
          postsCount={profile.postsCount}
          followersCount={profile.followersCount}
          followingCount={profile.followingCount}
          createdAt={profile.createdAt}
          country={profile.country}
          formerUsernamesCount={profile.formerUsernames.length}
          onTogglePreview={() => setPreviewAsPublic(true)}
        />
        <ProfilePosts
          posts={ownPosts}
          isSelf
          username={profile.username}
          sort={sort}
          onSortChange={handleSortChange}
          hasNextPage={Boolean(ownQuery.data?.meta.hasNextPage)}
          isFetching={ownQuery.isFetching}
          onLoadMore={() => setPage((current) => current + 1)}
        />
      </div>
    )
  }

  if (!showOwnProfile && publicData) {
    const profile = publicData
    const isPreview = isSelf && previewAsPublic
    const canMessage =
      !profile.isPrivate || profile.isFollowing || profile.followsViewer

    return (
      <div className={appUi("page", "flex flex-col items-center gap-4")}>
        <ProfileItem
          name={profile.name}
          username={profile.username}
          avatar={profile.avatar}
          bio={profile.bio}
          gender={profile.gender}
          hideGender={profile.hideGender}
          age={profile.age}
          hideAge={profile.hideAge}
          isSelf={isSelf}
          isPreview={isPreview}
          onTogglePreview={
            isPreview ? () => setPreviewAsPublic(false) : undefined
          }
          isPrivate={profile.isPrivate}
          postsCount={profile.posts?.meta.total ?? 0}
          followersCount={profile.followersCount ?? 0}
          followingCount={profile.followingCount ?? 0}
          createdAt={profile.createdAt ?? ""}
          country={profile.country ?? ""}
          formerUsernamesCount={profile.formerUsernamesCount ?? 0}
          userId={profile.id}
          isFollowing={profile.isFollowing}
          isRequested={profile.isRequested}
          canMessage={canMessage}
        />
        <ProfilePosts
          posts={publicPosts}
          isSelf={false}
          username={profile.username}
          isPrivate={profile.posts === null}
          sort={sort}
          onSortChange={handleSortChange}
          hasNextPage={Boolean(profile.posts?.meta.hasNextPage)}
          isFetching={publicQuery.isFetching}
          onLoadMore={() => setPage((current) => current + 1)}
        />
      </div>
    )
  }

  const activeError = showOwnProfile ? ownQuery.error : publicQuery.error

  return (
    <div className={appUi("page", "flex flex-col items-center gap-4")}>
      {activeError ? (
        <Card className="bg-transparent ring-0">
          <CardDescription>
            {getApiErrorMessage(
              activeError,
              showOwnProfile
                ? "Could not load your profile."
                : "Profile unavailable."
            )}
          </CardDescription>
        </Card>
      ) : (
        <Spinner className="size-80" />
      )}
    </div>
  )
}
