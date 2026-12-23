import { z } from "zod";

import { REPORT_REASONS } from "../../constants/report.constants.ts";

const tagNameSchema = z
  .string()
  .trim()
  .min(1, "Tag cannot be empty.")
  .max(31, "Tag must be 30 characters or fewer.")
  .transform(value => value.replace(/^#+/, "").toLowerCase())
  .pipe(
    z
      .string()
      .min(1, "Tag cannot be empty.")
      .max(30, "Tag must be 30 characters or fewer.")
      .regex(
        /^[\p{L}\p{N}_]+$/u,
        "Tag can only contain letters, numbers, and underscores."
      )
  );

export const tagNameParamsSchema = z.object({
  name: tagNameSchema,
});

export const tagOrderSchema = z.enum(["name", "newest", "popular"]);

const searchSchema = z
  .string()
  .trim()
  .max(31, "Search must be 30 characters or fewer.")
  .transform(value => value.replace(/^#+/, "").toLowerCase())
  .refine(
    value => value.length === 0 || /^[\p{L}\p{N}_]+$/u.test(value),
    "Search can only contain letters, numbers, and underscores."
  )
  .optional()
  .default("");

export const tagsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: searchSchema,
  order: tagOrderSchema.default("popular"),
});

export const searchTagsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(50, "Search must be 50 characters or fewer.").optional().default(""),
});

export const reportTagSchema = z.object({
  reason: z.enum(REPORT_REASONS),
  description: z
    .string()
    .trim()
    .max(500, "Description must be 500 characters or fewer.")
    .optional()
    .default(""),
});

export type TagsQuery = z.infer<typeof tagsQuerySchema>;
export type TagOrder = z.infer<typeof tagOrderSchema>;
export type ReportTagInput = z.infer<typeof reportTagSchema>;
export type SearchTagsQuery = z.infer<typeof searchTagsQuerySchema>;
