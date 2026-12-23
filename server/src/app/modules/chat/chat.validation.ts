import { z } from "zod";

import { REPORT_REASONS } from "../../constants/report.constants.ts";

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id.");

export const createDirectChatSchema = z.object({
  userId: objectIdSchema,
});

export const createMessageSchema = z
  .object({
    body: z
      .string()
      .trim()
      .max(2000, "Message must be 2000 characters or fewer.")
      .optional()
      .default(""),
    attachments: z
      .array(z.url("Enter a valid attachment URL."))
      .max(5, "At most 5 attachments.")
      .optional()
      .default([]),
    replyTo: objectIdSchema.nullable().optional(),
  })
  .refine(value => value.body.length > 0 || value.attachments.length > 0, {
    message: "Message must contain text or an attachment.",
    path: ["body"],
  });

export const markChatReadSchema = z
  .object({
    messageIds: z
      .array(objectIdSchema)
      .min(1, "Provide at least one message id.")
      .max(200, "At most 200 messages can be marked read at once.")
      .optional(),
  })
  .default({});

export const updateMessageSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Message cannot be empty.")
    .max(2000, "Message must be 2000 characters or fewer."),
});

export const chatIdParamsSchema = z.object({
  chatId: objectIdSchema,
});

export const messageIdParamsSchema = z.object({
  messageId: objectIdSchema,
});

export const messageOrderSchema = z.enum(["newest", "oldest"]);

export const messagesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(30),
  order: messageOrderSchema.default("newest"),
});

export const reportChatSchema = z.object({
  reason: z.enum(REPORT_REASONS),
  description: z
    .string()
    .trim()
    .max(500, "Description must be 500 characters or fewer.")
    .optional()
    .default(""),
});

export type CreateDirectChatInput = z.infer<typeof createDirectChatSchema>;
export type CreateMessageInput = z.infer<typeof createMessageSchema>;
export type UpdateMessageInput = z.infer<typeof updateMessageSchema>;
export type MarkChatReadInput = z.infer<typeof markChatReadSchema>;
export type MessagesQuery = z.infer<typeof messagesQuerySchema>;
export type MessageOrder = z.infer<typeof messageOrderSchema>;
export type ReportChatInput = z.infer<typeof reportChatSchema>;
