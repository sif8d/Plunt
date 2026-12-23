import { Types } from "mongoose";

import { AppError } from "../../errors/appError.ts";
import { removeCommentsForPosts } from "../comment/comment.cleanup.ts";
import {
  assertOwnedMediaUrls,
  deleteOwnedMediaUrls,
} from "../media/media.service.ts";
import {
  deleteNotificationsForPosts,
  deleteUnreadActionNotifications,
} from "../notification/notification.cleanup.ts";
import { createNotification } from "../notification/notification.service.ts";
import { removeEmptyTags } from "../tag/tag.cleanup.ts";
import { Tag } from "../tag/tag.model.ts";
import { User } from "../user/user.model.ts";
import type { IUser } from "../user/user.types.ts";
import type { PaginationParams } from "../user/user.validation.ts";
import { Post } from "./post.model.ts";
import { PostReport } from "./postReport.model.ts";
import type { IPost } from "./post.types.ts";
import type {
  CreatePostInput,
  FeedQuery,
  PostOrder,
  ReportPostInput,
  SearchPostsQuery,
  UpdatePostInput,
} from "./post.validation.ts";

type AuthorSummary = {
  id: Types.ObjectId;
  name: string;
  username: string;
  avatar: string;
  isFollowing: boolean;
  isRequested: boolean;
};

type SerializedPost = {
  id: Types.ObjectId;
  author: AuthorSummary | null;
  title: string;
  body: string;
  media: string[];
  tags: { id: Types.ObjectId; name: string }[];
  visibility: IPost["visibility"];
  commentsEnabled: boolean;
  savingEnabled: boolean;
  views: number;
  reactions: {
    likes: number;
    dislikes: number;
    saves: number;
    comments: number;
  };
  likedByMe: boolean;
  dislikedByMe: boolean;
  savedByMe: boolean;
  createdAt: Date;
  updatedAt: Date;
};

const buildMeta = (page: number, limit: number, total: number) => {
  const totalPages = Math.ceil(total / limit);

  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

const includesId = (ids: Types.ObjectId[], id: Types.ObjectId) =>
  ids.some(value => value.equals(id));

const resolveTags = async (names: string[]): Promise<Types.ObjectId[]> => {
  if (names.length === 0) {
    return [];
  }

  const uniqueNames = [...new Set(names)];

  const tags = await Promise.all(
    uniqueNames.map(name =>
      Tag.findOneAndUpdate(
        { name },
        { $setOnInsert: { name, date: new Date() } },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
      )
    )
  );

  return tags.map(tag => tag._id);
};

const getAuthors = async (authorIds: Types.ObjectId[], viewer?: IUser) => {
  const uniqueIds = [...new Set(authorIds.map(String))].map(
    id => new Types.ObjectId(id)
  );

  if (uniqueIds.length === 0) {
    return new Map<string, AuthorSummary>();
  }

  const users = await User.find({ _id: { $in: uniqueIds } }).select(
    "profile.personaleInfo.name profile.personaleInfo.username profile.personaleInfo.avatar"
  );
  const followingSet = new Set(
    viewer ? viewer.profile.following.map(id => id.toString()) : []
  );
  const requestedSet = new Set(
    viewer
      ? viewer.profile.sentFollowRequests.map(item => item.user.toString())
      : []
  );

  return new Map<string, AuthorSummary>(
    users.map(user => {
      const id = user._id.toString();
      const isFollowing = followingSet.has(id);

      return [
        id,
        {
          id: user._id,
          name: user.profile.personaleInfo.name,
          username: user.profile.personaleInfo.username,
          avatar: user.profile.personaleInfo.avatar ?? "",
          isFollowing,
          isRequested: !isFollowing && requestedSet.has(id),
        },
      ];
    })
  );
};

const getTagNames = async (posts: IPost[]) => {
  const tagIds = posts.flatMap(post => post.tags);
  const uniqueIds = [...new Set(tagIds.map(String))].map(
    id => new Types.ObjectId(id)
  );

  if (uniqueIds.length === 0) {
    return new Map<string, string>();
  }

  const tags = await Tag.find({ _id: { $in: uniqueIds } }).select("name");

  return new Map<string, string>(
    tags.map(tag => [tag._id.toString(), tag.name])
  );
};

const serializePosts = async (
  posts: IPost[],
  viewer?: IUser
): Promise<SerializedPost[]> => {
  if (posts.length === 0) {
    return [];
  }

  const [authors, tagNames] = await Promise.all([
    getAuthors(posts.map(post => post.author), viewer),
    getTagNames(posts),
  ]);

  return posts.map(post => {
    const author = authors.get(post.author.toString()) ?? null;

    return {
      id: post._id,
      author,
      title: post.title,
      body: post.body,
      media: post.media,
      tags: post.tags.map(tagId => ({
        id: tagId,
        name: tagNames.get(tagId.toString()) ?? "",
      })),
      visibility: post.visibility,
      commentsEnabled: post.commentsEnabled,
      savingEnabled: post.savingEnabled,
      views: post.views,
      reactions: {
        likes: post.likes.length,
        dislikes: post.dislikes.length,
        saves: post.saves.length,
        comments: post.comments.length,
      },
      likedByMe: viewer ? includesId(post.likes, viewer._id) : false,
      dislikedByMe: viewer ? includesId(post.dislikes, viewer._id) : false,
      savedByMe: viewer ? includesId(post.saves, viewer._id) : false,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    };
  });
};

export const getPostForViewer = async (postId: string, viewer?: IUser) => {
  if (!Types.ObjectId.isValid(postId)) {
    throw new AppError("invalid_post_id", "Invalid post id.", 400);
  }

  const post = await Post.findById(postId);

  if (!post) {
    throw new AppError("post_not_found", "Post not found.", 404);
  }

  const author = await User.findById(post.author).select(
    "status profile.followers profile.blocked profile.settings.privacyAndVisibility.privateAccount"
  );

  if (!author || author.status !== "active") {
    throw new AppError("post_not_found", "Post not found.", 404);
  }

  const isAuthor = !!viewer && viewer._id.equals(author._id);
  const isFollower =
    !!viewer && includesId(author.profile.followers, viewer._id);

  if (viewer && !isAuthor) {
    if (includesId(viewer.profile.blocked, author._id)) {
      throw new AppError("post_not_found", "Post not found.", 404);
    }

    if (includesId(author.profile.blocked, viewer._id)) {
      throw new AppError("post_not_found", "Post not found.", 404);
    }
  }

  const isPrivate = author.profile.settings.privacyAndVisibility.privateAccount;

  if (!isAuthor) {
    if (isPrivate) {
      throw new AppError(
        "post_private",
        "This account is private.",
        403
      );
    }

    if (post.visibility === "private") {
      throw new AppError("post_private", "This post is private.", 403);
    }

    if (post.visibility === "followers" && !isFollower) {
      throw new AppError(
        "post_followers_only",
        "This post is only visible to followers.",
        403
      );
    }
  }

  return { post, author };
};

export const createPost = async (user: IUser, data: CreatePostInput) => {
  if (data.media.length > 0) {
    await assertOwnedMediaUrls(user._id, "posts", data.media);
  }

  const tagIds = await resolveTags(data.tags);

  const post = await Post.create({
    author: user._id,
    title: data.title,
    body: data.body,
    media: data.media,
    tags: tagIds,
    visibility: data.visibility,
    commentsEnabled: data.commentsEnabled,
    savingEnabled: data.savingEnabled,
  });

  await Promise.all([
    User.updateOne(
      { _id: user._id },
      { $addToSet: { "profile.posts": post._id } }
    ),
    tagIds.length > 0
      ? Tag.updateMany(
          { _id: { $in: tagIds } },
          { $addToSet: { posts: post._id } }
        )
      : Promise.resolve(),
  ]);

  const [serialized] = await serializePosts([post], user);

  return serialized;
};

export const updatePost = async (
  user: IUser,
  postId: string,
  data: UpdatePostInput
) => {
  const post = await Post.findById(postId);

  if (!post || !post.author.equals(user._id)) {
    throw new AppError("post_not_found", "Post not found.", 404);
  }

  const nextTitle = data.title ?? post.title;
  const nextBody = data.body ?? post.body;
  const nextMedia = data.media ?? post.media;

  if (nextTitle.trim().length === 0) {
    throw new AppError("empty_title", "Post must have a title.", 400);
  }

  if (nextBody.trim().length === 0 && nextMedia.length === 0) {
    throw new AppError(
      "empty_post",
      "Post must contain text or media.",
      400
    );
  }

  if (data.media !== undefined && data.media.length > 0) {
    await assertOwnedMediaUrls(user._id, "posts", data.media);
  }

  const removedMedia =
    data.media !== undefined
      ? post.media.filter(url => !data.media!.includes(url))
      : [];

  const update: Record<string, unknown> = {};

  if (data.title !== undefined) update.title = data.title;
  if (data.body !== undefined) update.body = data.body;
  if (data.media !== undefined) update.media = data.media;
  if (data.visibility !== undefined) update.visibility = data.visibility;
  if (data.commentsEnabled !== undefined) {
    update.commentsEnabled = data.commentsEnabled;
  }
  if (data.savingEnabled !== undefined) {
    update.savingEnabled = data.savingEnabled;
  }

  let removedTags: Types.ObjectId[] = [];
  let addedTags: Types.ObjectId[] = [];

  if (data.tags !== undefined) {
    const tagIds = await resolveTags(data.tags);

    removedTags = post.tags.filter(
      tagId => !tagIds.some(next => next.equals(tagId))
    );
    addedTags = tagIds.filter(
      tagId => !post.tags.some(current => current.equals(tagId))
    );

    update.tags = tagIds;
  }

  Object.assign(post, update);
  await post.save();

  const syncs: Promise<unknown>[] = [];

  if (removedTags.length > 0) {
    syncs.push(
      Tag.updateMany(
        { _id: { $in: removedTags } },
        { $pull: { posts: post._id } }
      )
    );
  }

  if (addedTags.length > 0) {
    syncs.push(
      Tag.updateMany(
        { _id: { $in: addedTags } },
        { $addToSet: { posts: post._id } }
      )
    );
  }

  if (syncs.length > 0) {
    await Promise.all(syncs);
  }

  if (removedMedia.length > 0) {
    await deleteOwnedMediaUrls(removedMedia, user._id);
  }

  const [serialized] = await serializePosts([post], user);

  return serialized;
};

export const deletePost = async (user: IUser, postId: string) => {
  if (!Types.ObjectId.isValid(postId)) {
    throw new AppError("invalid_post_id", "Invalid post id.", 400);
  }

  const post = await Post.findOneAndDelete({
    _id: postId,
    author: user._id,
  });

  if (!post) {
    throw new AppError("post_not_found", "Post not found.", 404);
  }

  await Promise.all([
    User.updateMany(
      {},
      {
        $pull: {
          "profile.posts": post._id,
          "profile.activity.likes": post._id,
          "profile.activity.dislikes": post._id,
          "profile.activity.saved": post._id,
          "profile.activity.comments": post._id,
        },
      }
    ),
    removeCommentsForPosts([post._id]),
    deleteNotificationsForPosts([post._id]),
    deleteOwnedMediaUrls(post.media, user._id),
    PostReport.deleteMany({ post: post._id }),
    post.tags.length > 0
      ? (async () => {
          await Tag.updateMany(
            { _id: { $in: post.tags } },
            { $pull: { posts: post._id } }
          );
          await removeEmptyTags(post.tags);
        })()
      : Promise.resolve(),
  ]);
};

export const reportPost = async (
  user: IUser,
  postId: string,
  data: ReportPostInput
) => {
  if (!Types.ObjectId.isValid(postId)) {
    throw new AppError("invalid_post_id", "Invalid post id.", 400);
  }

  const post = await Post.findById(postId).select("_id");

  if (!post) {
    throw new AppError("post_not_found", "Post not found.", 404);
  }

  const existing = await PostReport.findOne({
    post: post._id,
    reporter: user._id,
  }).select("_id");

  if (existing) {
    throw new AppError(
      "post_already_reported",
      "You already reported this post.",
      409
    );
  }

  let report;

  try {
    report = await PostReport.create({
      post: post._id,
      reporter: user._id,
      reason: data.reason,
    });
  } catch (err) {
    if ((err as { code?: number }).code === 11000) {
      throw new AppError(
        "post_already_reported",
        "You already reported this post.",
        409
      );
    }

    throw err;
  }

  return {
    id: report._id,
    post: post._id,
    reason: report.reason,
    createdAt: report.createdAt,
  };
};

export const getPost = async (postId: string, viewer?: IUser) => {
  const { post } = await getPostForViewer(postId, viewer);

  const [serialized] = await serializePosts([post], viewer);

  return serialized;
};

export const markPostViewed = async (postId: string, viewer?: IUser) => {
  const { post } = await getPostForViewer(postId, viewer);

  if (!viewer) {
    const updated = await Post.findByIdAndUpdate(
      post._id,
      { $inc: { views: 1 } },
      { returnDocument: "after" }
    ).select("_id views");

    return {
      id: post._id,
      views: updated?.views ?? post.views + 1,
    };
  }

  const updated = await Post.findOneAndUpdate(
    { _id: post._id, viewedBy: { $ne: viewer._id } },
    { $inc: { views: 1 }, $addToSet: { viewedBy: viewer._id } },
    { returnDocument: "after" }
  ).select("_id views");

  if (!updated) {
    const current = await Post.findById(post._id).select("_id views");

    return {
      id: post._id,
      views: current?.views ?? post.views,
    };
  }

  return {
    id: post._id,
    views: updated.views,
  };
};

type SearchPostRow = {
  _id: Types.ObjectId;
  title: string;
  body: string;
  media: string[];
};

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildTitleMatchScore = (normalizedQuery: string) => ({
  $cond: [
    { $eq: ["$_title", normalizedQuery] },
    3,
    {
      $cond: [
        { $eq: [{ $indexOfCP: ["$_title", normalizedQuery] }, 0] },
        2,
        { $cond: [{ $gte: [{ $indexOfCP: ["$_title", normalizedQuery] }, 0] }, 1, 0] },
      ],
    },
  ],
});

export const searchPosts = async (
  query: SearchPostsQuery,
  viewer?: IUser
) => {
  const { page, limit, q } = query;

  if (q.length === 0) {
    return { items: [], meta: buildMeta(page, limit, 0) };
  }

  const allowedAuthors = await User.find({
    status: "active",
    "profile.settings.privacyAndVisibility.privateAccount": { $ne: true },
  }).select("_id");

  let authorIds = allowedAuthors.map(author => author._id);

  if (viewer) {
    authorIds = authorIds.filter(
      id => !includesId(viewer.profile.blocked, id)
    );

    if (authorIds.length > 0) {
      const blockers = await User.find({
        _id: { $in: authorIds },
        "profile.blocked": viewer._id,
      }).select("_id");
      const blockerIds = new Set(blockers.map(blocker => blocker._id.toString()));
      authorIds = authorIds.filter(id => !blockerIds.has(id.toString()));
    }
  }

  const normalizedQuery = q.toLowerCase();
  const pattern = new RegExp(escapeRegex(q), "i");
  const filter = {
    visibility: "public" as const,
    author: { $in: authorIds },
    title: { $regex: pattern },
  };

  const [total, posts] = await Promise.all([
    Post.countDocuments(filter),
    Post.aggregate<SearchPostRow>([
      { $match: filter },
      { $addFields: { _title: { $toLower: "$title" } } },
      { $addFields: { _matchScore: buildTitleMatchScore(normalizedQuery) } },
      { $sort: { _matchScore: -1, views: -1, createdAt: -1, _id: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      { $project: { _id: 1, title: 1, body: 1, media: 1 } },
    ]),
  ]);

  const items = posts.map(post => {
    const firstMedia = post.media[0] ?? null;

    return {
      id: post._id,
      title: post.title,
      media: firstMedia,
      body: firstMedia === null ? post.body : null,
    };
  });

  return { items, meta: buildMeta(page, limit, total) };
};

export const getFeed = async (query: FeedQuery, viewer?: IUser) => {
  const { page, limit, order } = query;

  const allowedAuthors = await User.find({
    status: "active",
    "profile.settings.privacyAndVisibility.privateAccount": { $ne: true },
  }).select("_id");

  let authorIds = allowedAuthors.map(author => author._id);

  if (viewer) {
    authorIds = authorIds.filter(
      id => !includesId(viewer.profile.blocked, id)
    );

    if (authorIds.length > 0) {
      const blockers = await User.find({
        _id: { $in: authorIds },
        "profile.blocked": viewer._id,
      }).select("_id");
      const blockerIds = new Set(blockers.map(blocker => blocker._id.toString()));
      authorIds = authorIds.filter(id => !blockerIds.has(id.toString()));
    }
  }

  const filter = {
    visibility: "public" as const,
    author: { $in: authorIds },
  };

  const total = await Post.countDocuments(filter);
  const posts = await Post.aggregate<IPost>(
    buildPostPipeline(filter, order, (page - 1) * limit, limit)
  );

  const items = await serializePosts(posts, viewer);

  return { items, meta: buildMeta(page, limit, total) };
};

export const getMyPosts = async (
  user: IUser,
  pagination: PaginationParams
) => {
  const { page, limit } = pagination;
  const filter = { author: user._id };
  const total = await Post.countDocuments(filter);

  const posts = await Post.aggregate<IPost>(
    buildPostPipeline(filter, "newest", (page - 1) * limit, limit)
  );

  const items = await serializePosts(posts, user);

  return { items, meta: buildMeta(page, limit, total) };
};

export const getUserPosts = async (
  username: string,
  viewer: IUser | undefined,
  pagination: PaginationParams
) => {
  const { page, limit } = pagination;

  const author = await User.findOne({
    "profile.personaleInfo.username": username,
    status: { $ne: "deleted" },
  }).select(
    "status profile.followers profile.blocked profile.settings.privacyAndVisibility.privateAccount"
  );

  if (!author || author.status !== "active") {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  const isAuthor = !!viewer && viewer._id.equals(author._id);
  const isFollower =
    !!viewer && includesId(author.profile.followers, viewer._id);
  const isPrivate = author.profile.settings.privacyAndVisibility.privateAccount;

  if (viewer && !isAuthor && includesId(viewer.profile.blocked, author._id)) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  if (viewer && !isAuthor && includesId(author.profile.blocked, viewer._id)) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  if (isPrivate && !isAuthor && !isFollower) {
    throw new AppError("account_private", "This account is private.", 403);
  }

  const filter: {
    author: Types.ObjectId;
    visibility?: "public" | { $in: ("public" | "followers")[] };
  } = { author: author._id };

  if (!isAuthor) {
    filter.visibility = isFollower
      ? { $in: ["public", "followers"] }
      : "public";
  }

  const total = await Post.countDocuments(filter);
  const posts = await Post.aggregate<IPost>(
    buildPostPipeline(filter, "newest", (page - 1) * limit, limit)
  );

  const items = await serializePosts(posts, viewer);

  return { items, meta: buildMeta(page, limit, total) };
};

const buildVisiblePostsFilter = async (
  postIds: Types.ObjectId[],
  viewer?: IUser
): Promise<Record<string, unknown> | null> => {
  if (postIds.length === 0) {
    return null;
  }

  const authorIds = await Post.distinct("author", { _id: { $in: postIds } });
  const authors = await User.find({
    _id: { $in: authorIds },
    status: "active",
  }).select(
    "_id profile.followers profile.blocked profile.settings.privacyAndVisibility.privateAccount"
  );

  const eligible = authors.filter(author => {
    const isPrivate =
      author.profile.settings.privacyAndVisibility.privateAccount;

    if (!viewer) {
      return !isPrivate;
    }

    if (author._id.equals(viewer._id)) {
      return true;
    }

    if (includesId(viewer.profile.blocked, author._id)) {
      return false;
    }

    if (includesId(author.profile.blocked, viewer._id)) {
      return false;
    }

    return true;
  });

  if (!viewer) {
    return {
      _id: { $in: postIds },
      visibility: "public",
      author: { $in: eligible.map(author => author._id) },
    };
  }

  const followed = eligible.filter(author =>
    includesId(author.profile.followers, viewer._id)
  );
  const publicAuthors = eligible.filter(
    author => !author.profile.settings.privacyAndVisibility.privateAccount
  );

  const or: Record<string, unknown>[] = [{ author: viewer._id }];

  if (followed.length > 0) {
    or.push({
      author: { $in: followed.map(author => author._id) },
      visibility: { $in: ["public", "followers"] },
    });
  }

  if (publicAuthors.length > 0) {
    or.push({
      author: { $in: publicAuthors.map(author => author._id) },
      visibility: "public",
    });
  }

  return { _id: { $in: postIds }, $or: or };
};

export const getPostsByIds = async (
  postIds: Types.ObjectId[],
  viewer: IUser | undefined,
  pagination: PaginationParams,
  order?: PostOrder
) => {
  const { page, limit } = pagination;
  const filter = await buildVisiblePostsFilter(postIds, viewer);

  if (!filter) {
    return { items: [], meta: buildMeta(page, limit, 0) };
  }

  const total = await Post.countDocuments(filter);
  const posts = order
    ? await Post.aggregate<IPost>(
        buildPostPipeline(filter, order, (page - 1) * limit, limit)
      )
    : await Post.aggregate<IPost>([
        { $match: filter },
        {
          $addFields: {
            _order: { $indexOfArray: [postIds, "$_id"] },
          },
        },
        { $sort: { _order: 1 } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
      ]);

  const items = await serializePosts(posts, viewer);

  return { items, meta: buildMeta(page, limit, total) };
};

export const getPostsByTag = async (
  postIds: Types.ObjectId[],
  viewer: IUser | undefined,
  query: FeedQuery
) => {
  const { page, limit, order } = query;
  const filter = await buildVisiblePostsFilter(postIds, viewer);

  if (!filter) {
    return { items: [], meta: buildMeta(page, limit, 0) };
  }

  const total = await Post.countDocuments(filter);
  const posts = await Post.aggregate<IPost>(
    buildPostPipeline(filter, order, (page - 1) * limit, limit)
  );

  const items = await serializePosts(posts, viewer);

  return { items, meta: buildMeta(page, limit, total) };
};

const buildPostPipeline = (
  filter: Record<string, unknown>,
  order: PostOrder,
  skip: number,
  limit: number
) => {
  const sortByOrder: Record<PostOrder, Record<string, 1 | -1>> = {
    newest: { createdAt: -1, _id: -1 },
    oldest: { createdAt: 1, _id: 1 },
    most_liked: { _likeCount: -1, createdAt: -1 },
    most_disliked: { _dislikeCount: -1, createdAt: -1 },
    most_viewed: { views: -1, createdAt: -1, _id: -1 },
    popular: { _popularity: -1, createdAt: -1 },
  };

  return [
    { $match: filter },
    {
      $addFields: {
        _likeCount: { $size: "$likes" },
        _dislikeCount: { $size: "$dislikes" },
        _saveCount: { $size: "$saves" },
        _commentCount: { $size: "$comments" },
        _popularity: {
          $add: [
            { $size: "$likes" },
            { $size: "$dislikes" },
            { $size: "$saves" },
            { $size: "$comments" },
            "$views",
          ],
        },
      },
    },
    { $sort: sortByOrder[order] },
    { $skip: skip },
    { $limit: limit },
  ];
};

export const likePost = async (user: IUser, postId: string) => {
  const { post } = await getPostForViewer(postId, user);

  const [postResult] = await Promise.all([
    Post.updateOne(
      { _id: post._id },
      {
        $addToSet: { likes: user._id },
        $pull: { dislikes: user._id },
      }
    ),
    User.updateOne(
      { _id: user._id },
      {
        $addToSet: { "profile.activity.likes": post._id },
        $pull: { "profile.activity.dislikes": post._id },
      }
    ),
  ]);

  if (postResult.modifiedCount > 0) {
    await deleteUnreadActionNotifications({
      recipientId: post.author,
      actorId: user._id,
      types: ["dislike"],
      postId: post._id,
    });
    await createNotification({
      recipientId: post.author,
      actorId: user._id,
      type: "like",
      postId: post._id,
    });
  }

  return getReactionState(post._id, user);
};

export const unlikePost = async (user: IUser, postId: string) => {
  const { post } = await getPostForViewer(postId, user);

  const [postResult] = await Promise.all([
    Post.updateOne({ _id: post._id }, { $pull: { likes: user._id } }),
    User.updateOne(
      { _id: user._id },
      { $pull: { "profile.activity.likes": post._id } }
    ),
  ]);

  if (postResult.modifiedCount > 0) {
    await deleteUnreadActionNotifications({
      recipientId: post.author,
      actorId: user._id,
      types: ["like"],
      postId: post._id,
    });
  }

  return getReactionState(post._id, user);
};

export const dislikePost = async (user: IUser, postId: string) => {
  const { post } = await getPostForViewer(postId, user);

  const [postResult] = await Promise.all([
    Post.updateOne(
      { _id: post._id },
      {
        $addToSet: { dislikes: user._id },
        $pull: { likes: user._id },
      }
    ),
    User.updateOne(
      { _id: user._id },
      {
        $addToSet: { "profile.activity.dislikes": post._id },
        $pull: { "profile.activity.likes": post._id },
      }
    ),
  ]);

  if (postResult.modifiedCount > 0) {
    await deleteUnreadActionNotifications({
      recipientId: post.author,
      actorId: user._id,
      types: ["like"],
      postId: post._id,
    });
    await createNotification({
      recipientId: post.author,
      actorId: user._id,
      type: "dislike",
      postId: post._id,
    });
  }

  return getReactionState(post._id, user);
};

export const undislikePost = async (user: IUser, postId: string) => {
  const { post } = await getPostForViewer(postId, user);

  const [postResult] = await Promise.all([
    Post.updateOne({ _id: post._id }, { $pull: { dislikes: user._id } }),
    User.updateOne(
      { _id: user._id },
      { $pull: { "profile.activity.dislikes": post._id } }
    ),
  ]);

  if (postResult.modifiedCount > 0) {
    await deleteUnreadActionNotifications({
      recipientId: post.author,
      actorId: user._id,
      types: ["dislike"],
      postId: post._id,
    });
  }

  return getReactionState(post._id, user);
};

export const savePost = async (user: IUser, postId: string) => {
  const { post } = await getPostForViewer(postId, user);

  if (!post.savingEnabled) {
    throw new AppError(
      "saving_disabled",
      "Saving is disabled for this post.",
      403
    );
  }

  const [postResult] = await Promise.all([
    Post.updateOne({ _id: post._id }, { $addToSet: { saves: user._id } }),
    User.updateOne(
      { _id: user._id },
      { $addToSet: { "profile.activity.saved": post._id } }
    ),
  ]);

  if (postResult.modifiedCount > 0) {
    await createNotification({
      recipientId: post.author,
      actorId: user._id,
      type: "save",
      postId: post._id,
    });
  }

  return getReactionState(post._id, user);
};

export const unsavePost = async (user: IUser, postId: string) => {
  const { post } = await getPostForViewer(postId, user);

  const [postResult] = await Promise.all([
    Post.updateOne({ _id: post._id }, { $pull: { saves: user._id } }),
    User.updateOne(
      { _id: user._id },
      { $pull: { "profile.activity.saved": post._id } }
    ),
  ]);

  if (postResult.modifiedCount > 0) {
    await deleteUnreadActionNotifications({
      recipientId: post.author,
      actorId: user._id,
      types: ["save"],
      postId: post._id,
    });
  }

  return getReactionState(post._id, user);
};

const getReactionState = async (
  postId: Types.ObjectId,
  viewer: IUser
) => {
  const post = await Post.findById(postId).select(
    "likes dislikes saves comments"
  );

  if (!post) {
    throw new AppError("post_not_found", "Post not found.", 404);
  }

  return {
    likes: post.likes.length,
    dislikes: post.dislikes.length,
    saves: post.saves.length,
    comments: post.comments.length,
    likedByMe: includesId(post.likes, viewer._id),
    dislikedByMe: includesId(post.dislikes, viewer._id),
    savedByMe: includesId(post.saves, viewer._id),
  };
};
