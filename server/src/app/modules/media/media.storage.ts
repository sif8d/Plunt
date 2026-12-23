import { randomUUID } from "node:crypto";
import { mkdir, stat, unlink, writeFile } from "node:fs/promises";
import { dirname, join, posix } from "node:path";

import { DeleteObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

import { env } from "../../../config/env.ts";
import { AppError } from "../../errors/appError.ts";

export type MediaKind = "avatars" | "posts" | "chat";

const MEDIA_KINDS: MediaKind[] = ["avatars", "posts", "chat"];
const KEY_PATTERN = /^(avatars|posts|chat)\/[0-9a-f]{24}\/[a-zA-Z0-9-]+\.[a-z0-9]+$/;

const isS3 = env.storageDriver === "s3";

const localPublicBase = env.mediaPublicUrl ?? `http://localhost:${env.port}/uploads`;

if (isS3) {
  const missing: string[] = [];
  if (!env.s3Bucket) missing.push("S3_BUCKET");
  if (!env.s3AccessKeyId) missing.push("S3_ACCESS_KEY_ID");
  if (!env.s3SecretAccessKey) missing.push("S3_SECRET_ACCESS_KEY");
  if (!env.mediaPublicUrl) missing.push("MEDIA_PUBLIC_URL");

  if (missing.length > 0) {
    throw new Error(`Missing required object storage environment variable(s): ${missing.join(", ")}`);
  }
}

const publicBase = (isS3 ? env.mediaPublicUrl! : localPublicBase).replace(/\/+$/, "");

const s3Client = isS3
  ? new S3Client({
      region: env.s3Region,
      ...(env.s3Endpoint ? { endpoint: env.s3Endpoint } : {}),
      credentials: {
        accessKeyId: env.s3AccessKeyId,
        secretAccessKey: env.s3SecretAccessKey,
      },
      forcePathStyle: env.s3ForcePathStyle,
    })
  : null;

const getLocalPath = (key: string): string => {
  if (!KEY_PATTERN.test(key)) {
    throw new AppError("invalid_storage_key", "Invalid storage key.", 400);
  }

  const normalized = posix.normalize(key);
  const fullPath = join(env.uploadDir, ...normalized.split("/"));
  const uploadRoot = env.uploadDir.endsWith("/") ? env.uploadDir : `${env.uploadDir}/`;

  if (!fullPath.startsWith(uploadRoot)) {
    throw new AppError("invalid_storage_key", "Invalid storage key.", 400);
  }

  return fullPath;
};

const isMissingObjectError = (error: unknown): boolean => {
  if (!error || typeof error !== "object") return false;
  const value = error as {
    name?: string;
    Code?: string;
    $metadata?: { httpStatusCode?: number };
  };

  return (
    value.$metadata?.httpStatusCode === 404 ||
    value.name === "NotFound" ||
    value.name === "NoSuchKey" ||
    value.Code === "NoSuchKey"
  );
};

export const getMediaPublicBase = (): string => publicBase;

export const getStorageKind = (key: string): MediaKind | null => {
  const [kind] = key.split("/");
  return MEDIA_KINDS.includes(kind as MediaKind) ? (kind as MediaKind) : null;
};

export const buildStorageKey = (kind: MediaKind, ownerId: string, extension: string): string =>
  `${kind}/${ownerId}/${randomUUID()}.${extension}`;

export const isStorageUrl = (url: string): boolean => url.startsWith(`${publicBase}/`);

export const extractStorageKey = (url: string): string | null => {
  const prefix = `${publicBase}/`;

  if (!url.startsWith(prefix)) {
    return null;
  }

  const raw = url.slice(prefix.length).split(/[?#]/)[0];

  if (!raw) {
    return null;
  }

  return KEY_PATTERN.test(raw) ? raw : null;
};

export const isOwnedStorageKey = (key: string, kind: MediaKind, ownerId: string): boolean => {
  return KEY_PATTERN.test(key) && key.startsWith(`${kind}/${ownerId}/`);
};

export const isAnyOwnedStorageKey = (key: string, ownerId: string): boolean => {
  if (!KEY_PATTERN.test(key)) {
    return false;
  }

  return key.split("/")[1] === ownerId;
};

export const putStorageObject = async (
  key: string,
  body: Buffer,
  contentType: string,
): Promise<{ key: string; url: string; size: number }> => {
  if (isS3 && s3Client) {
    await s3Client.send(
      new PutObjectCommand({
        Bucket: env.s3Bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );

    return {
      key,
      url: `${publicBase}/${key}`,
      size: body.length,
    };
  }

  const filePath = getLocalPath(key);
  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(filePath, body);

  return {
    key,
    url: `${publicBase}/${key}`,
    size: body.length,
  };
};

export const getStorageObjectSize = async (key: string): Promise<number> => {
  if (isS3 && s3Client) {
    try {
      const response = await s3Client.send(
        new HeadObjectCommand({
          Bucket: env.s3Bucket,
          Key: key,
        }),
      );
      return response.ContentLength ?? 0;
    } catch (error) {
      if (isMissingObjectError(error)) {
        return 0;
      }
      throw error;
    }
  }

  try {
    const fileStats = await stat(getLocalPath(key));
    return fileStats.size;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return 0;
    }
    throw error;
  }
};

export const deleteStorageObject = async (key: string): Promise<number> => {
  if (isS3 && s3Client) {
    const size = await getStorageObjectSize(key);

    try {
      await s3Client.send(
        new DeleteObjectCommand({
          Bucket: env.s3Bucket,
          Key: key,
        }),
      );
    } catch (error) {
      if (!isMissingObjectError(error)) {
        throw error;
      }
    }

    return size;
  }

  const filePath = getLocalPath(key);
  let size = 0;

  try {
    const fileStats = await stat(filePath);
    size = fileStats.size;
    await unlink(filePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }
  }

  return size;
};
