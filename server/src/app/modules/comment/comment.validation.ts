import { z } from "zod";

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id.");

const bodySchema = z
  .string()
  .trim()
  .min(1, "Comment cannot be empty.")
  .max(2000, "Comment must be 2000 characters or fewer.");

export const createCommentSchema = z.object({
  body: bodySchema,
  parentId: objectIdSchema.optional(),
});

export const updateCommentSchema = z.object({
  body: bodySchema,
});

export const commentIdParamsSchema = z.object({
  commentId: objectIdSchema,
});

export const postIdParamsSchema = z.object({
  postId: objectIdSchema,
});

export const commentOrderSchema = z.enum(["newest", "oldest"]);

export const commentsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  order: commentOrderSchema.default("newest"),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type UpdateCommentInput = z.infer<typeof updateCommentSchema>;
export type CommentsQuery = z.infer<typeof commentsQuerySchema>;
export type CommentOrder = z.infer<typeof commentOrderSchema>;
