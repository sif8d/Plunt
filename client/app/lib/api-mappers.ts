import type {
  ApiComment,
  ApiNotification,
  ApiOwnProfile,
  ApiPost,
  ApiPublicProfile,
  ApiTag,
  ApiUserProfile,
  Comment,
  Hashtag,
  Post,
  ProfileUser,
  UserSummary,
} from "~/types"

export const toUserSummary = (user: ApiUserProfile): UserSummary => ({
  id: user._id,
  name: user.profile.personaleInfo.name,
  username: user.profile.personaleInfo.username,
  avatar: user.profile.personaleInfo.avatar ?? "",
  email: user.email,
})

export const mapApiPost = (post: ApiPost): Post => ({
  id: post.id,
  authorId: post.author?.id ?? "",
  title: post.title,
  body: post.body,
  createdAt: post.createdAt,
  views: post.views,
  visibility: post.visibility,
  media: {
    images: post.media.map((url, index) => ({
      id: `${post.id}-media-${index}`,
      name: `Media ${index + 1}`,
      meta: "",
      src: url,
      url,
    })),
  },
  commentsEnabled: post.commentsEnabled,
  savingEnabled: post.savingEnabled,
  reactions: [
    { emoji: "like", count: post.reactions.likes },
    { emoji: "dislike", count: post.reactions.dislikes },
    { emoji: "comment", count: post.reactions.comments },
    { emoji: "save", count: post.reactions.saves },
  ],
})

export const mapApiComment = (comment: ApiComment): Comment => ({
  id: comment.id,
  postId: comment.postId,
  authorId: comment.author?.id ?? "",
  parentId: comment.parentId ?? undefined,
  text: comment.body,
  date: comment.date,
  edited: comment.isEdited,
  isMine: comment.isMine,
})

export const mapApiTag = (tag: ApiTag | { id: string; name: string; postCount: number }): Hashtag => ({
  id: tag.id,
  name: tag.name,
  createdAt: "createdAt" in tag ? tag.createdAt : "",
  postCount: tag.postCount,
})

export const mapNotification = (notification: ApiNotification) => ({
  id: notification.id,
  type: notification.type,
  title: notification.title,
  excerpt: notification.excerpt,
  createdAt: new Date(notification.createdAt),
  dateLabel: notification.dateLabel,
  targetUrl: notification.targetUrl,
  actorId: notification.actorId ?? undefined,
  readAt: notification.readAt,
  isRead: notification.isRead,
})

export const mapOwnProfile = (
  profile: ApiOwnProfile,
  posts: Post[] = profile.posts.map(mapApiPost)
): ProfileUser => ({
  id: profile.username,
  name: profile.name,
  displayName: profile.name,
  username: profile.username,
  avatar: profile.avatar,
  bio: profile.bio,
  isPrivate: false,
  isSelf: true,
  isActive: true,
  stats: {
    postsCount: profile.postsCount,
    followersCount: profile.followersCount,
    followingCount: profile.followingCount,
  },
  about: {
    username: profile.username,
    accountCreatedOn: profile.createdAt,
    accountBasedOn: profile.country,
    formerUsernamesCount: profile.formerUsernames.length,
  },
  posts,
})

export const mapPublicProfile = (
  profile: ApiPublicProfile,
  posts: Post[] = profile.posts?.items.map(mapApiPost) ?? []
): ProfileUser => ({
  id: profile.username,
  name: profile.name,
  displayName: profile.name,
  username: profile.username,
  avatar: profile.avatar,
  bio: profile.bio,
  isPrivate: profile.posts === null,
  isSelf: false,
  isActive: true,
  stats: {
    postsCount: profile.posts?.meta.total ?? 0,
    followersCount: profile.followersCount ?? 0,
    followingCount: profile.followingCount ?? 0,
  },
  about: {
    username: profile.username,
    accountCreatedOn: profile.createdAt ?? "",
    accountBasedOn: profile.country ?? "",
    formerUsernamesCount: profile.formerUsernamesCount ?? 0,
  },
  posts,
})
