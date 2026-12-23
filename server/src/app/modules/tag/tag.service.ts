import { Types } from "mongoose";

import { AppError } from "../../errors/appError.ts";
import { getPostsByTag } from "../post/post.service.ts";
import type { FeedQuery } from "../post/post.validation.ts";
import type { IUser } from "../user/user.types.ts";
import { Tag } from "./tag.model.ts";
import { TagReport } from "./tagReport.model.ts";
import type { ITag } from "./tag.type.ts";
import type { ReportTagInput, SearchTagsQuery, TagsQuery } from "./tag.validation.ts";

type SerializedTag = {
  id: Types.ObjectId;
  name: string;
  createdAt: Date;
  postCount: number;
};

type TagWithCount = ITag & { postCount: number };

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

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const serializeTag = (tag: TagWithCount): SerializedTag => ({
  id: tag._id,
  name: tag.name,
  createdAt: tag.date,
  postCount: tag.postCount,
});

const findTag = async (name: string) => {
  const tag = await Tag.findOne({
    name,
    "posts.0": { $exists: true },
  });

  if (!tag) {
    throw new AppError("tag_not_found", "Tag not found.", 404);
  }

  return tag;
};

type SearchTagRow = {
  _id: Types.ObjectId;
  name: string;
  postCount: number;
};

const normalizeTagSearchValue = (value: string) =>
  value.toLowerCase().replace(/[_\s]+/g, "");

const buildTagMatchScore = (normalizedQuery: string) => ({
  $cond: [
    { $eq: ["$_normalized", normalizedQuery] },
    3,
    {
      $cond: [
        { $eq: [{ $indexOfCP: ["$_normalized", normalizedQuery] }, 0] },
        2,
        { $cond: [{ $gte: [{ $indexOfCP: ["$_normalized", normalizedQuery] }, 0] }, 1, 0] },
      ],
    },
  ],
});

export const searchTags = async (query: SearchTagsQuery) => {
  const { page, limit, q } = query;
  const normalizedQuery = normalizeTagSearchValue(q);

  if (normalizedQuery.length === 0) {
    return { items: [], meta: buildMeta(page, limit, 0) };
  }

  const pattern = new RegExp(escapeRegex(normalizedQuery));

  const [result] = await Tag.aggregate<{
    items: SearchTagRow[];
    total: { count: number }[];
  }>([
    { $match: { "posts.0": { $exists: true } } },
    {
      $addFields: {
        _normalized: {
          $replaceAll: {
            input: {
              $replaceAll: {
                input: { $toLower: "$name" },
                find: "_",
                replacement: "",
              },
            },
            find: " ",
            replacement: "",
          },
        },
        postCount: { $size: "$posts" },
      },
    },
    { $match: { _normalized: { $regex: pattern } } },
    { $addFields: { _matchScore: buildTagMatchScore(normalizedQuery) } },
    {
      $facet: {
        items: [
          { $sort: { _matchScore: -1, postCount: -1, date: -1, _id: -1 } },
          { $skip: (page - 1) * limit },
          { $limit: limit },
          { $project: { _id: 1, name: 1, postCount: 1 } },
        ],
        total: [{ $count: "count" }],
      },
    },
  ]);

  const total = result?.total[0]?.count ?? 0;
  const items = (result?.items ?? []).map(tag => ({
    id: tag._id,
    name: tag.name,
    postCount: tag.postCount,
  }));

  return { items, meta: buildMeta(page, limit, total) };
};

export const getTags = async (query: TagsQuery) => {
  const { page, limit, q, order } = query;

  const match: Record<string, unknown> = { "posts.0": { $exists: true } };

  if (q.length > 0) {
    match.name = { $regex: escapeRegex(q) };
  }

  const sort: Record<string, 1 | -1> =
    order === "name"
      ? { name: 1 }
      : order === "newest"
        ? { date: -1, _id: -1 }
        : { postCount: -1, date: -1, _id: -1 };

  const [total, tags] = await Promise.all([
    Tag.countDocuments(match),
    Tag.aggregate<TagWithCount>([
      { $match: match },
      { $addFields: { postCount: { $size: "$posts" } } },
      { $sort: sort },
      { $skip: (page - 1) * limit },
      { $limit: limit },
    ]),
  ]);

  return {
    items: tags.map(serializeTag),
    meta: buildMeta(page, limit, total),
  };
};

export const getTag = async (name: string) => {
  const tag = await findTag(name);

  return {
    id: tag._id,
    name: tag.name,
    createdAt: tag.date,
    postCount: tag.posts.length,
  };
};

export const getTagPosts = async (
  name: string,
  viewer: IUser | undefined,
  query: FeedQuery
) => {
  const tag = await findTag(name);

  return getPostsByTag(tag.posts, viewer, query);
};

export const reportTag = async (
  user: IUser,
  name: string,
  data: ReportTagInput
) => {
  const tag = await findTag(name);

  const existing = await TagReport.findOne({
    tag: tag._id,
    reporter: user._id,
  }).select("_id");

  if (existing) {
    throw new AppError(
      "tag_already_reported",
      "You already reported this tag.",
      409
    );
  }

  let report;

  try {
    report = await TagReport.create({
      tag: tag._id,
      reporter: user._id,
      reason: data.reason,
      description: data.description,
    });
  } catch (err) {
    if ((err as { code?: number }).code === 11000) {
      throw new AppError(
        "tag_already_reported",
        "You already reported this tag.",
        409
      );
    }

    throw err;
  }

  return {
    id: report._id,
    tag: { id: tag._id, name: tag.name },
    reason: report.reason,
    description: report.description,
    status: report.status,
    createdAt: report.createdAt,
  };
};
