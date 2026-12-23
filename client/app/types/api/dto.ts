import type { ID } from "../common"

export type PaginationMeta = {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export type ApiEnvelope<T> = {
  message?: string
  data: T
  meta?: PaginationMeta
}

export type Paginated<T> = {
  items: T[]
  meta: PaginationMeta
}

export type AuthorSummary = {
  id: ID
  name: string
  username: string
  avatar: string
  isFollowing?: boolean
  isRequested?: boolean
}

export type ApiPost = {
  id: ID
  author: AuthorSummary | null
  title: string
  body: string
  media: string[]
  tags: { id: ID; name: string }[]
  visibility: "public" | "followers" | "private"
  commentsEnabled: boolean
  savingEnabled: boolean
  views: number
  reactions: {
    likes: number
    dislikes: number
    saves: number
    comments: number
  }
  likedByMe: boolean
  dislikedByMe: boolean
  savedByMe: boolean
  comment?: {
    id: ID
    body: string
    likes: number
    dislikes: number
  }
  createdAt: string
  updatedAt: string
}

export type ApiReactionState = {
  likes: number
  dislikes: number
  saves: number
  comments: number
  likedByMe: boolean
  dislikedByMe: boolean
  savedByMe: boolean
}

export type ApiComment = {
  id: ID
  postId: ID
  parentId: ID | null
  parentAuthor: AuthorSummary | null
  author: AuthorSummary | null
  body: string
  isEdited: boolean
  date: string
  likes: number
  dislikes: number
  repliesCount: number
  likedByMe: boolean
  dislikedByMe: boolean
  isMine: boolean
}

export type ApiTag = {
  id: ID
  name: string
  createdAt: string
  postCount: number
}

export type ApiTagSearchResult = {
  id: ID
  name: string
  postCount: number
}

export type ApiUserSearchResult = {
  id: ID
  name: string
  username: string
  avatar: string
  isFollowing: boolean
  isRequested: boolean
}

export type ApiPostSearchResult = {
  id: ID
  title: string
  media: string | null
  body: string | null
}

export type ApiNotificationType =
  | "like"
  | "dislike"
  | "comment"
  | "save"
  | "follow"
  | "unfollow"
  | "follow_request"
  | "follow_request_confirmation"
  | "mention"
  | "login"

export type ApiNotification = {
  id: ID
  type: ApiNotificationType
  title: string
  excerpt: string
  createdAt: string
  dateLabel: string
  targetUrl: string
  actorId: ID | null
  readAt: string | null
  isRead: boolean
}

export type ApiReactionUser = {
  id: ID
  username: string
  avatar: string
}

export type ApiRelationUser = {
  id: ID
  username: string
  avatar: string
  isFollowing: boolean
  isRequested: boolean
}

export type ApiFollowRequestUser = ApiRelationUser & {
  createdAt: string
}

export type ApiUserProfile = {
  _id: ID
  email: string
  status: "active" | "deleted" | "deactive"
  profile: {
    personaleInfo: {
      name: string
      username: string
      usernameChangeCount: number
      formerUsernames: string[]
      avatar?: string
      bio?: string
    }
    personalDetails: {
      gender: string
      country: string
      dateOfBirth: string
    }
    settings: Record<string, unknown>
    activity: Record<string, unknown>
    posts: ID[]
    followers: ID[]
    following: ID[]
    muted: ID[]
    blocked: ID[]
  }
}

export type ApiOwnProfile = {
  name: string
  username: string
  bio: string
  avatar: string
  country: string
  gender: string
  hideGender: boolean
  hideAge: boolean
  age: number
  createdAt: string
  formerUsernames: string[]
  followersCount: number
  followingCount: number
  postsCount: number
  posts: ApiPost[]
}

export type ApiPublicProfile = {
  id: ID
  name: string
  username: string
  avatar: string
  bio: string
  isPrivate: boolean
  isFollowing: boolean
  isRequested: boolean
  followsViewer: boolean
  country: string | null
  createdAt: string | null
  age: number | null
  gender: string | null
  hideGender: boolean
  hideAge: boolean
  followersCount: number | null
  followingCount: number | null
  formerUsernamesCount: number | null
  posts: Paginated<ApiPost> | null
  likes: Paginated<ApiPost> | null
  dislikes: Paginated<ApiPost> | null
}

export type ApiChat = {
  id: ID
  type: "direct"
  name: string
  username: string
  avatar: string
  participantIds: ID[]
  otherUser: AuthorSummary
  unreadCount: number
  isBlocked: boolean
  lastMessageAt: string | null
  lastMessagePreview: string
}

export type ApiMessageReply = {
  id: ID
  body: string
  senderId: ID
  hasAttachments: boolean
}

export type ApiChatMessage = {
  id: ID
  chatId: ID
  sender: AuthorSummary
  body: string
  attachments: string[]
  replyTo: ApiMessageReply | null
  isEdited: boolean
  isMine: boolean
  readBy: { userId: ID; readAt: string }[]
  createdAt: string
  updatedAt: string
}

export type ApiChatReport = {
  id: ID
  chat: ID
  reason: string
  description: string
  status: "pending" | "reviewed" | "dismissed"
  createdAt: string
}

export type ApiLoginResult = ApiUserProfile & {
  token: string
  accessToken: string
  sessionId: ID | null
}

export type ApiVerifyEmailResult = {
  token: string
  accessToken: string
  user: ApiUserProfile
  sessionId: ID | null
}

export type ApiRefreshResult = {
  accessToken: string
  status: "active" | "deleted" | "deactive"
  deletedAt: string | null
}

export type ApiLoginResponse =
  | {
      message: "success"
      data: ApiLoginResult
    }
  | {
      token: string
      accessToken: string
      status: "deleted"
      deletedAt: string
      message: string
    }

export type ApiOwnSettings = {
  general: {
    theme: "light" | "dark" | "system"
    language: string
  }
  notifications: {
    enable: boolean
    yourContent: {
      postLikes: boolean
      postDislikes: boolean
      postComments: boolean
      postSaves: boolean
    }
    followerActivity: {
      newFollowers: boolean
      unfollows: boolean
      followRequestConfirmation: boolean
    }
    logs: {
      logins: boolean
    }
  }
  security: {
    activeSessions: {
      _id: ID
      device: "phone" | "computer" | "unknown"
      browser: string | null
      location: string | null
      date: string | null
    }[]
    currentSessionId: ID | null
    passwordLastChange: string | null
  }
  privacyAndVisibility: {
    privateAccount: boolean
    yourInformation: {
      hideAge: boolean
      hideGender: boolean
    }
    accountStatus: {
      hideAccountCreationDate: boolean
      hideAccountLocation: boolean
      hideFormerUsernames: boolean
    }
    yourActivity: {
      hideFollowers: boolean
      hideFollowings: boolean
    }
  }
  messages: {
    activeStatus: boolean
    readReceipts: boolean
    typingIndicator: boolean
  }
  data: {
    storageAndData: {
      fullStorage: number
      usedStorage: number
    }
    cookies: "necessary_only" | "accept_all" | "reject_all"
  }
}

export type ApiSettingsSection = keyof ApiOwnSettings

export type ApiSearchUsersQuery = {
  page?: number
  limit?: number
  q?: string
}

export type ApiSearchPostsQuery = {
  page?: number
  limit?: number
  q?: string
}

export type ApiSearchTagsQuery = {
  page?: number
  limit?: number
  q?: string
}

export type ApiNotificationTab =
  | "all"
  | "follows"
  | "mentions"
  | "your_content"
  | "logs"
