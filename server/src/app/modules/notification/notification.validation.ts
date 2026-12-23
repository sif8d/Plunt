import { z } from "zod";

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id.");

export const notificationTabSchema = z.enum([
  "all",
  "follows",
  "mentions",
  "your_content",
  "logs",
]);

export const notificationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  tab: notificationTabSchema.default("all"),
});

export const readAllNotificationsQuerySchema = z.object({
  tab: notificationTabSchema.default("all"),
});

export const notificationIdParamsSchema = z.object({
  notificationId: objectIdSchema,
});

export type NotificationsQuery = z.infer<typeof notificationsQuerySchema>;
export type ReadAllNotificationsQuery = z.infer<
  typeof readAllNotificationsQuerySchema
>;
