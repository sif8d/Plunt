import { z } from "zod";

export const uploadMediaBodySchema = z.object({
  kind: z.enum(["posts", "chat"]),
});

export const deleteMediaSchema = z.object({
  urls: z
    .array(z.url("Enter a valid media URL."))
    .min(1, "Provide at least one media URL.")
    .max(5, "At most 5 media URLs can be deleted at once."),
});

export type UploadMediaBody = z.infer<typeof uploadMediaBodySchema>;
export type DeleteMediaBody = z.infer<typeof deleteMediaSchema>;
