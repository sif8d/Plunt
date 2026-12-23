import type { Types } from "mongoose";
import { deleteChatsForUser } from "../chat/chat.cleanup.ts";
import {
  removeCommentsByAuthor,
  removeCommentsForPosts,
} from "../comment/comment.cleanup.ts";
import { deleteOwnedMediaUrls } from "../media/media.service.ts";
import { CommentReport } from "../comment/commentReport.model.ts";
import {
  deleteNotificationsForPosts,
  deleteNotificationsForUser,
} from "../notification/notification.cleanup.ts";
import { Post } from "../post/post.model.ts";
import { disconnectUser } from "../../realtime/socket.emitter.ts";
import { PostReport } from "../post/postReport.model.ts";
import { removeEmptyTags } from "../tag/tag.cleanup.ts";
import { Tag } from "../tag/tag.model.ts";
import { TagReport } from "../tag/tagReport.model.ts";
import { EmailChange } from "./emailChange.model.ts";
import { PasswordReset } from "./passwordReset.model.ts";
import { User } from "./user.model.ts";
import type { IUser } from "./user.types.ts";

export const DELETION_WINDOW_MS = 48 * 60 * 60 * 1000;

export const isDeletionExpired = (
  user: Pick<IUser, "status" | "deletedAt">
): boolean => {
  if (user.status !== "deleted" || !user.deletedAt) {
    return false;
  }

  return Date.now() >= user.deletedAt.getTime() + DELETION_WINDOW_MS;
};

export const hardDeleteUser = async (userId: Types.ObjectId) => {
  const [posts, user] = await Promise.all([
    Post.find({ author: userId }).select("_id tags media"),
    User.findById(userId).select("profile.personaleInfo.avatar"),
  ]);
  const postIds = posts.map(post => post._id);
  const postMedia = posts.flatMap(post => post.media);
  const avatar = user?.profile.personaleInfo.avatar;

  disconnectUser(userId);

  await Promise.all([
    deleteOwnedMediaUrls(
      [...postMedia, ...(avatar ? [avatar] : [])],
      userId
    ),
    User.deleteOne({ _id: userId }),
    User.updateMany(
      {},
      {
        $pull: {
          "profile.followers": userId,
          "profile.following": userId,
          "profile.muted": userId,
          "profile.blocked": userId,
          "profile.followRequests": { user: userId },
          "profile.sentFollowRequests": { user: userId },
          "profile.posts": { $in: postIds },
          "profile.activity.likes": { $in: postIds },
          "profile.activity.dislikes": { $in: postIds },
          "profile.activity.saved": { $in: postIds },
          "profile.activity.comments": { $in: postIds },
        },
      }
    ),
    Post.deleteMany({ author: userId }),
    Post.updateMany(
      { viewedBy: userId },
      { $pull: { viewedBy: userId } }
    ),
    removeCommentsForPosts(postIds),
    removeCommentsByAuthor(userId),
    postIds.length > 0
      ? (async () => {
          await Tag.updateMany({}, { $pull: { posts: { $in: postIds } } });
          await removeEmptyTags();
        })()
      : Promise.resolve(),
    TagReport.deleteMany({ reporter: userId }),
    PostReport.deleteMany({
      $or: [{ post: { $in: postIds } }, { reporter: userId }],
    }),
    CommentReport.deleteMany({ reporter: userId }),
    deleteNotificationsForPosts(postIds),
    deleteNotificationsForUser(userId),
    deleteChatsForUser(userId),
    EmailChange.deleteOne({ user: userId }),
    PasswordReset.deleteOne({ user: userId }),
  ]);
};

/**
 * Physically removes every account whose 48h deletion window has passed.
 * Returns the number of accounts purged.
 */
export const purgeExpiredDeletions = async (): Promise<number> => {
  const cutoff = new Date(Date.now() - DELETION_WINDOW_MS);

  const expired = await User.find({
    status: "deleted",
    deletedAt: { $ne: null, $lte: cutoff },
  }).select("_id");

  for (const user of expired) {
    await hardDeleteUser(user._id);
  }

  return expired.length;
};

export const clearDeletionFields = {
  deleteReason: null,
  deletedAt: null,
};
