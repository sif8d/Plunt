import { config } from "dotenv";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

config({ path: join(dirname(fileURLToPath(import.meta.url)), "../.env") });

const serverRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

const required = ["RESEND_API_KEY", "MAIL_FROM"] as const;

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

const emailDeliveryValue = process.env.EMAIL_DELIVERY?.trim().toLowerCase();

export const env = {
  port: process.env.PORT as string,
  dbUri: process.env.DB_URI as string,
  nodeEnv: process.env.NODE_ENV?.trim().toLowerCase() || "development",
  resendApiKey: process.env.RESEND_API_KEY as string,
  mailFrom: process.env.MAIL_FROM as string,
  mailReplyTo: process.env.MAIL_REPLY_TO?.trim() || null,
  emailDelivery:
    emailDeliveryValue === "resend"
      ? ("resend" as const)
      : emailDeliveryValue === "console"
        ? ("console" as const)
        : ("auto" as const),
  clientOrigin: process.env.CLIENT_ORIGIN?.trim() || null,
  storageDriver:
    process.env.STORAGE_DRIVER?.trim().toLowerCase() === "s3"
      ? ("s3" as const)
      : ("local" as const),
  uploadDir: resolve(
    process.env.UPLOAD_DIR?.trim() || join(serverRoot, "uploads")
  ),
  mediaPublicUrl: process.env.MEDIA_PUBLIC_URL?.trim() || null,
  s3Endpoint: process.env.S3_ENDPOINT?.trim() || null,
  s3Region: process.env.S3_REGION?.trim() || "auto",
  s3Bucket: process.env.S3_BUCKET?.trim() || "",
  s3AccessKeyId: process.env.S3_ACCESS_KEY_ID?.trim() || "",
  s3SecretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "",
  s3ForcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
};

export const JWT_SECRET = process.env.JWT_SECRET as string;
