import { Types } from "mongoose";

import { AppError } from "../../errors/appError.ts";
import { createNotification } from "../notification/notification.service.ts";
import { Post } from "../post/post.model.ts";
import { getPostForViewer } from "../post/post.service.ts";
import type { IPost } from "../post/post.types.ts";
import { User } from "../user/user.model.ts";
import type { IUser } from "../user/user.types.ts";
import { deleteCommentTree } from "./comment.cleanup.ts";
import { Comment } from "./comment.model.ts";
import { CommentReaction } from "./commentReaction.model.ts";
import type { CommentReactionType, IComment } from "./comment.type.ts";
import type {
  CommentsQuery,
  CreateCommentInput,
  UpdateCommentInput,
} from "./comment.validation.ts";

type AuthorSummary = {
  id: Types.ObjectId;
  name: string;
  username: string;
  avatar: string;
};

type SerializedComment = {
  id: Types.ObjectId;
  postId: Types.ObjectId;
  parentId: Types.ObjectId | null;
  parentAuthor: AuthorSummary | null;
  author: AuthorSummary | null;
  body: string;
  isEdited: boolean;
  date: Date;
  likes: number;
  dislikes: number;
  repliesCount: number;
  likedByMe: boolean;
  dislikedByMe: boolean;
  isMine: boolean;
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

const getAuthors = async (authorIds: Types.ObjectId[]) => {
  const uniqueIds = [...new Set(authorIds.map(String))].map(
    id => new Types.ObjectId(id)
  );

  if (uniqueIds.length === 0) {
    return new Map<string, AuthorSummary>();
  }

  const users = await User.find({ _id: { $in: uniqueIds } }).select(
    "profile.personaleInfo.name profile.personaleInfo.username profile.personaleInfo.avatar"
  );

  return new Map<string, AuthorSummary>(
    users.map(user => [
      user._id.toString(),
      {
        id: user._id,
        name: user.profile.personaleInfo.name,
        username: user.profile.personaleInfo.username,
        avatar: user.profile.personaleInfo.avatar ?? "",
      },
    ])
  );
};

const getViewerReactions = async (
  commentIds: Types.ObjectId[],
  viewer?: IUser
) => {
  if (!viewer || commentIds.length === 0) {
    return new Map<string, CommentReactionType>();
  }

  const reactions = await CommentReaction.find({
    user: viewer._id,
    comment: { $in: commentIds },
  }).select("comment type");

  return new Map<string, CommentReactionType>(
    reactions.map(reaction => [reaction.comment.toString(), reaction.type])
  );
};

const serializeComments = async (
  comments: IComment[],
  viewer?: IUser
): Promise<SerializedComment[]> => {
  if (comments.length === 0) {
    return [];
  }

  const parentIds = [...new Set(
    comments
      .map(comment => comment.parent?.toString())
      .filter((id): id is string => Boolean(id))
  )].map(id => new Types.ObjectId(id));

  const parents = parentIds.length > 0
    ? await Comment.find({ _id: { $in: parentIds } }).select("author")
    : [];

  const [authors, reactions] = await Promise.all([
    getAuthors([
      ...comments.map(comment => comment.author),
      ...parents.map(parent => parent.author),
    ]),
    getViewerReactions(
      comments.map(comment => comment._id),
      viewer
    ),
  ]);

  const parentAuthorByCommentId = new Map(
    parents.map(parent => [
      parent._id.toString(),
      authors.get(parent.author.toString()) ?? null,
    ])
  );

  return comments.map(comment => {
    const reaction = reactions.get(comment._id.toString());
    const parentAuthor = comment.parent
      ? parentAuthorByCommentId.get(comment.parent.toString()) ?? null
      : null;

    return {
      id: comment._id,
      postId: comment.post,
      parentId: comment.parent,
      parentAuthor,
      author: authors.get(comment.author.toString()) ?? null,
      body: comment.body,
      isEdited: comment.isEdited,
      date: comment.date,
      likes: comment.likes,
      dislikes: comment.dislikes,
      repliesCount: comment.replies.length,
      likedByMe: reaction === "like",
      dislikedByMe: reaction === "dislike",
      isMine: !!viewer && viewer._id.equals(comment.author),
    };
  });
};

const getCommentForViewer = async (commentId: string, viewer?: IUser) => {
  if (!Types.ObjectId.isValid(commentId)) {
    throw new AppError("invalid_comment_id", "Invalid comment id.", 400);
  }

  const comment = await Comment.findById(commentId);

  if (!comment) {
    throw new AppError("comment_not_found", "Comment not found.", 404);
  }

  // Enforces post visibility, private accounts and blocks.
  await getPostForViewer(comment.post.toString(), viewer);

  return comment;
};

export const createComment = async (
  user: IUser,
  postId: string,
  data: CreateCommentInput
) => {
  const { post } = await getPostForViewer(postId, user);

  if (!post.commentsEnabled) {
    throw new AppError(
      "comments_disabled",
      "Comments are disabled for this post.",
      403
    );
  }

  let parent: IComment | null = null;

  if (data.parentId) {
    parent = await Comment.findById(data.parentId);

    if (!parent || !parent.post.equals(post._id)) {
      throw new AppError("comment_not_found", "Comment not found.", 404);
    }

    if (parent.parent) {
      throw new AppError(
        "reply_depth_exceeded",
        "Replies can only target top-level comments.",
        400
      );
    }
  }

  const comment = await Comment.create({
    post: post._id,
    author: user._id,
    parent: parent ? parent._id : null,
    body: data.body,
  });

  const syncs: Promise<unknown>[] = [
    Post.updateOne(
      { _id: post._id },
      { $addToSet: { comments: comment._id } }
    ),
    User.updateOne(
      { _id: user._id },
      { $addToSet: { "profile.activity.comments": post._id } }
    ),
  ];

  if (parent) {
    syncs.push(
      Comment.updateOne(
        { _id: parent._id },
        { $addToSet: { replies: comment._id } }
      )
    );
  }

  await Promise.all(syncs);

  await notifyCommentCreated(user, post, comment);

  const [serialized] = await serializeComments([comment], user);

  return serialized;
};

const MENTION_PATTERN = /(?:^|[^\w.])@([a-zA-Z0-9_.]{3,30})/g;

const extractMentionedUsernames = (body: string): string[] => {
  const usernames = new Set<string>();

  for (const match of body.matchAll(MENTION_PATTERN)) {
    const username = match[1]!.toLowerCase().replace(/[._]+$/, "");

    if (/^[a-z0-9_.]{3,30}$/.test(username)) {
      usernames.add(username);
    }
  }

  return [...usernames];
};

const notifyCommentCreated = async (
  user: IUser,
  post: IPost,
  comment: IComment
): Promise<void> => {
  await createNotification({
    recipientId: post.author,
    actorId: user._id,
    type: "comment",
    postId: post._id,
    commentId: comment._id,
  });

  const usernames = extractMentionedUsernames(comment.body);

  if (usernames.length === 0) {
    return;
  }

  try {
    const mentionedUsers = await User.find({
      "profile.personaleInfo.username": { $in: usernames },
      status: "active",
      _id: { $ne: user._id },
    });

    await Promise.all(
      mentionedUsers.map(async mentionedUser => {
        if (mentionedUser._id.equals(post.author)) {
          return;
        }

        try {
          await getPostForViewer(post._id.toString(), mentionedUser);
        } catch {
          return;
        }

        await createNotification({
          recipientId: mentionedUser._id,
          actorId: user._id,
          type: "mention",
          postId: post._id,
          commentId: comment._id,
        });
      })
    );
  } catch (error) {
    console.error("[notification] Mention processing failed:", error);
  }
};

export const getPostComments = async (
  postId: string,
  viewer: IUser | undefined,
  query: CommentsQuery
) => {
  const { post } = await getPostForViewer(postId, viewer);
  const { page, limit, order } = query;

  const filter = { post: post._id, parent: null };
  const total = await Comment.countDocuments(filter);

  const comments = await Comment.find(filter)
    .sort(order === "newest" ? { date: -1, _id: -1 } : { date: 1, _id: 1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const items = await serializeComments(comments, viewer);

  return { items, meta: buildMeta(page, limit, total) };
};

export const getCommentReplies = async (
  commentId: string,
  viewer: IUser | undefined,
  query: CommentsQuery
) => {
  const comment = await getCommentForViewer(commentId, viewer);

  if (comment.parent) {
    throw new AppError(
      "not_top_level_comment",
      "Replies can only be fetched for top-level comments.",
      400
    );
  }

  const { page, limit, order } = query;
  const filter = { parent: comment._id };
  const total = await Comment.countDocuments(filter);

  const replies = await Comment.find(filter)
    .sort(order === "newest" ? { date: -1, _id: -1 } : { date: 1, _id: 1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const items = await serializeComments(replies, viewer);

  return { items, meta: buildMeta(page, limit, total) };
};

export const updateComment = async (
  user: IUser,
  commentId: string,
  data: UpdateCommentInput
) => {
  if (!Types.ObjectId.isValid(commentId)) {
    throw new AppError("invalid_comment_id", "Invalid comment id.", 400);
  }

  const comment = await Comment.findById(commentId);

  if (!comment || !comment.author.equals(user._id)) {
    throw new AppError("comment_not_found", "Comment not found.", 404);
  }

  if (comment.body !== data.body) {
    comment.body = data.body;
    comment.isEdited = true;
    await comment.save();
  }

  const [serialized] = await serializeComments([comment], user);

  return serialized;
};

export const deleteComment = async (user: IUser, commentId: string) => {
  if (!Types.ObjectId.isValid(commentId)) {
    throw new AppError("invalid_comment_id", "Invalid comment id.", 400);
  }

  const comment = await Comment.findById(commentId);

  if (!comment || !comment.author.equals(user._id)) {
    throw new AppError("comment_not_found", "Comment not found.", 404);
  }

  const removed = await deleteCommentTree([comment._id]);

  return { deleted: removed };
};

const getReactionState = async (commentId: Types.ObjectId, viewer: IUser) => {
  const comment = await Comment.findById(commentId).select("likes dislikes");

  if (!comment) {
    throw new AppError("comment_not_found", "Comment not found.", 404);
  }

  const reaction = await CommentReaction.findOne({
    comment: commentId,
    user: viewer._id,
  }).select("type");

  return {
    likes: comment.likes,
    dislikes: comment.dislikes,
    likedByMe: reaction?.type === "like",
    dislikedByMe: reaction?.type === "dislike",
  };
};

const setReaction = async (
  user: IUser,
  commentId: string,
  type: CommentReactionType
) => {
  const comment = await getCommentForViewer(commentId, user);

  const existing = await CommentReaction.findOne({
    comment: comment._id,
    user: user._id,
  });

  if (!existing) {
    await CommentReaction.create({
      comment: comment._id,
      user: user._id,
      type,
    });

    await Comment.updateOne(
      { _id: comment._id },
      type === "like" ? { $inc: { likes: 1 } } : { $inc: { dislikes: 1 } }
    );
  } else if (existing.type !== type) {
    existing.type = type;
    await existing.save();

    await Comment.updateOne(
      { _id: comment._id },
      type === "like"
        ? { $inc: { likes: 1, dislikes: -1 } }
        : { $inc: { dislikes: 1, likes: -1 } }
    );
  }

  return getReactionState(comment._id, user);
};

const removeReaction = async (
  user: IUser,
  commentId: string,
  type: CommentReactionType
) => {
  const comment = await getCommentForViewer(commentId, user);

  const removed = await CommentReaction.findOneAndDelete({
    comment: comment._id,
    user: user._id,
    type,
  });

  if (removed) {
    await Comment.updateOne(
      { _id: comment._id },
      type === "like" ? { $inc: { likes: -1 } } : { $inc: { dislikes: -1 } }
    );
  }

  return getReactionState(comment._id, user);
};

export const likeComment = (user: IUser, commentId: string) =>
  setReaction(user, commentId, "like");

export const unlikeComment = (user: IUser, commentId: string) =>
  removeReaction(user, commentId, "like");

export const dislikeComment = (user: IUser, commentId: string) =>
  setReaction(user, commentId, "dislike");

export const undislikeComment = (user: IUser, commentId: string) =>
  removeReaction(user, commentId, "dislike");
