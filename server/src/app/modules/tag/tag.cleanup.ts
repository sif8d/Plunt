import type { Types } from "mongoose";

import { Tag } from "./tag.model.ts";
import { TagReport } from "./tagReport.model.ts";

/**
 * Deletes tags that no longer have any posts (and their reports).
 * When `tagIds` is omitted, every empty tag is removed.
 */
export const removeEmptyTags = async (
  tagIds?: Types.ObjectId[]
): Promise<void> => {
  const filter: Record<string, unknown> = { posts: { $size: 0 } };

  if (tagIds) {
    if (tagIds.length === 0) {
      return;
    }

    filter._id = { $in: tagIds };
  }

  const empty = await Tag.find(filter).select("_id");

  if (empty.length === 0) {
    return;
  }

  const ids = empty.map(tag => tag._id);

  await Promise.all([
    Tag.deleteMany({ _id: { $in: ids } }),
    TagReport.deleteMany({ tag: { $in: ids } }),
  ]);
};
