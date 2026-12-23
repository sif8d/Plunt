import { Types } from "mongoose";

import { deleteNotificationsForComments } from "../notification/notification.cleanup.ts";
import { Post } from "../post/post.model.ts";
import { User } from "../user/user.model.ts";
import { Comment } from "./comment.model.ts";
import { CommentReaction } from "./commentReaction.model.ts";
import { CommentReport } from "./commentReport.model.ts";

type CommentRef = {
  post: Types.ObjectId;
  author: Types.ObjectId;
};

/**
 * Removes the given comments plus any replies attached to them, then keeps
 * Post.comments, Comment.replies, CommentReaction and User activity refs in
 * sync. One-level replies make this a single extra query.
 */
export const deleteCommentTree = async (
  commentIds: Types.ObjectId[]
): Promise<number> => {
  if (commentIds.length === 0) {
    return 0;
  }

  const comments = await Comment.find({
    $or: [{ _id: { $in: commentIds } }, { parent: { $in: commentIds } }],
  }).select("_id post author");

  if (comments.length === 0) {
    return 0;
  }

  const allIds = comments.map(comment => comment._id);
  const postIds = [...new Set(comments.map(c => c.post.toString()))].map(
    id => new Types.ObjectId(id)
  );

  await Promise.all([
    Comment.deleteMany({ _id: { $in: allIds } }),
    CommentReaction.deleteMany({ comment: { $in: allIds } }),
    CommentReport.deleteMany({ comment: { $in: allIds } }),
    deleteNotificationsForComments(allIds),
    Comment.updateMany(
      { _id: { $nin: allIds } },
      { $pull: { replies: { $in: allIds } } }
    ),
    Post.updateMany(
      { _id: { $in: postIds } },
      { $pull: { comments: { $in: allIds } } }
    ),
  ]);

  await syncActivityAfterDeletion(
    comments.map(comment => ({
      post: comment.post,
      author: comment.author,
    }))
  );

  return comments.length;
};

/**
 * Deletes every comment belonging to the given posts (used when posts are
 * deleted).
 */
export const removeCommentsForPosts = async (
  postIds: Types.ObjectId[]
): Promise<void> => {
  if (postIds.length === 0) {
    return;
  }

  const comments = await Comment.find({ post: { $in: postIds } }).select("_id");
  const commentIds = comments.map(comment => comment._id);

  await Promise.all([
    Comment.deleteMany({ post: { $in: postIds } }),
    commentIds.length > 0
      ? CommentReaction.deleteMany({ comment: { $in: commentIds } })
      : Promise.resolve(),
    commentIds.length > 0
      ? CommentReport.deleteMany({ comment: { $in: commentIds } })
      : Promise.resolve(),
    deleteNotificationsForComments(commentIds),
    User.updateMany(
      {},
      { $pull: { "profile.activity.comments": { $in: postIds } } }
    ),
  ]);
};

/**
 * Deletes every comment written by a user (used on hard account deletion).
 * Replies under their top-level comments are removed too.
 */
export const removeCommentsByAuthor = async (
  authorId: Types.ObjectId
): Promise<void> => {
  const own = await Comment.find({ author: authorId }).select("_id");

  await deleteCommentTree(own.map(comment => comment._id));
};

/**
 * For each author who lost comments, drop the post from their activity list
 * only if they have no comments left on that post.
 */
const syncActivityAfterDeletion = async (deleted: CommentRef[]) => {
  const byAuthor = new Map<
    string,
    { author: Types.ObjectId; posts: Set<string> }
  >();

  for (const { author, post } of deleted) {
    const key = author.toString();
    const entry = byAuthor.get(key) ?? {
      author,
      posts: new Set<string>(),
    };
    entry.posts.add(post.toString());
    byAuthor.set(key, entry);
  }

  await Promise.all(
    [...byAuthor.values()].map(async ({ author, posts }) => {
      const postIds = [...posts].map(id => new Types.ObjectId(id));

      const remaining = await Comment.distinct("post", {
        author,
        post: { $in: postIds },
      });
      const remainingIds = new Set(remaining.map(id => id.toString()));
      const toPull = postIds.filter(id => !remainingIds.has(id.toString()));

      if (toPull.length > 0) {
        await User.updateOne(
          { _id: author },
          { $pull: { "profile.activity.comments": { $in: toPull } } }
        );
      }
    })
  );
};
