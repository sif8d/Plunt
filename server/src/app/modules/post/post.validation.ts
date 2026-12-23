import { z } from "zod";

import { REPORT_REASONS } from "../../constants/report.constants.ts";

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id.");

const tagNameSchema = z
  .string()
  .trim()
  .min(1, "Tag cannot be empty.")
  .max(30, "Tag must be 30 characters or fewer.")
  .transform(value => value.replace(/^#+/, "").toLowerCase())
  .pipe(
    z
      .string()
      .min(1, "Tag cannot be empty.")
      .regex(/^[\p{L}\p{N}_]+$/u, "Tag can only contain letters, numbers, and underscores.")
  );

const orderSchema = z.enum([
  "newest",
  "oldest",
  "most_liked",
  "most_disliked",
  "most_viewed",
  "popular",
]);

export const createPostSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required.")
      .max(150, "Title must be 150 characters or fewer."),
    body: z.string().trim().max(5000, "Body must be 5000 characters or fewer.").optional().default(""),
    media: z.array(z.url("Enter a valid media URL.")).max(5, "At most 5 media items.").optional().default([]),
    tags: z.array(tagNameSchema).max(10, "At most 10 tags.").optional().default([]),
    visibility: z.enum(["public", "followers", "private"]).optional().default("public"),
    commentsEnabled: z.boolean().optional().default(true),
    savingEnabled: z.boolean().optional().default(true),
  })
  .refine(value => value.body.length > 0 || value.media.length > 0, {
    message: "Post must contain text or media.",
    path: ["body"],
  });

export const updatePostSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title cannot be empty.")
      .max(150, "Title must be 150 characters or fewer.")
      .optional(),
    body: z.string().trim().max(5000, "Body must be 5000 characters or fewer.").optional(),
    media: z.array(z.url("Enter a valid media URL.")).max(5, "At most 5 media items.").optional(),
    tags: z.array(tagNameSchema).max(10, "At most 10 tags.").optional(),
    visibility: z.enum(["public", "followers", "private"]).optional(),
    commentsEnabled: z.boolean().optional(),
    savingEnabled: z.boolean().optional(),
  })
  .refine(value => Object.keys(value).length > 0, {
    message: "Nothing to update.",
  });

export const postIdParamsSchema = z.object({
  postId: objectIdSchema,
});

export const feedQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  order: orderSchema.default("newest"),
});

export const searchPostsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(100, "Search must be 100 characters or fewer.").optional().default(""),
});

export const reportPostSchema = z.object({
  reason: z.enum(REPORT_REASONS),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type UpdatePostInput = z.infer<typeof updatePostSchema>;
export type FeedQuery = z.infer<typeof feedQuerySchema>;
export type PostOrder = z.infer<typeof orderSchema>;
export type ReportPostInput = z.infer<typeof reportPostSchema>;
export type SearchPostsQuery = z.infer<typeof searchPostsQuerySchema>;
