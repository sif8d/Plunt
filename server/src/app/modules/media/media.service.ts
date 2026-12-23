import { Types } from "mongoose";
import sharp, { type Metadata } from "sharp";

import { AppError } from "../../errors/appError.ts";
import { User } from "../user/user.model.ts";
import type { IUser } from "../user/user.types.ts";
import {
  buildStorageKey,
  deleteStorageObject,
  extractStorageKey,
  getStorageObjectSize,
  isAnyOwnedStorageKey,
  isOwnedStorageKey,
  isStorageUrl,
  putStorageObject,
  type MediaKind,
} from "./media.storage.ts";

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
export const MAX_FILES_PER_UPLOAD = 5;

export type UploadedFile = {
  buffer: Buffer;
  originalname: string;
  size: number;
  mimetype: string;
};

type AllowedImageFormat = {
  format: "jpeg" | "png" | "webp" | "gif" | "avif";
  extension: string;
  mime: string;
};

const ALLOWED_FORMATS: Record<AllowedImageFormat["format"], AllowedImageFormat> = {
  jpeg: { format: "jpeg", extension: "jpg", mime: "image/jpeg" },
  png: { format: "png", extension: "png", mime: "image/png" },
  webp: { format: "webp", extension: "webp", mime: "image/webp" },
  gif: { format: "gif", extension: "gif", mime: "image/gif" },
  avif: { format: "avif", extension: "avif", mime: "image/avif" },
};

const STORAGE_USAGE_PATH =
  "profile.settings.data.storageAndData.usedStorage";
const STORAGE_LIMIT_PATH =
  "profile.settings.data.storageAndData.fullStorage";

const detectAllowedImage = async (
  buffer: Buffer
): Promise<AllowedImageFormat> => {
  if (buffer.length === 0) {
    throw new AppError("empty_file", "File is empty.", 400);
  }

  let metadata: Metadata;

  try {
    metadata = await sharp(buffer, {
      failOn: "error",
      limitInputPixels: 50_000_000,
    }).metadata();
  } catch {
    throw new AppError(
      "invalid_image",
      "Could not read image file.",
      400
    );
  }

  let format: string | undefined = metadata.format;
  if (format === "heif" && metadata.compression === "av1") {
    format = "avif";
  }

  if (!format || !(format in ALLOWED_FORMATS)) {
    throw new AppError(
      "invalid_file_type",
      "Only JPEG, PNG, WebP, GIF, and AVIF images are allowed.",
      400
    );
  }

  if (!metadata.width || !metadata.height) {
    throw new AppError("invalid_image", "Invalid image dimensions.", 400);
  }

  return ALLOWED_FORMATS[format as AllowedImageFormat["format"]];
};

const validateFileBasics = (file: UploadedFile | undefined) => {
  if (!file || !file.buffer) {
    throw new AppError("file_required", "Select an image to upload.", 400);
  }

  if (file.size > MAX_UPLOAD_BYTES || file.buffer.length > MAX_UPLOAD_BYTES) {
    throw new AppError(
      "file_too_large",
      "Each image must be 2 MB or smaller.",
      413
    );
  }
};

const reserveStorage = async (
  userId: Types.ObjectId,
  bytes: number
): Promise<void> => {
  if (bytes <= 0) {
    return;
  }

  const updated = await User.findOneAndUpdate(
    {
      _id: userId,
      $expr: {
        $lte: [
          {
            $add: [
              { $ifNull: [`$${STORAGE_USAGE_PATH}`, 0] },
              bytes,
            ],
          },
          `$${STORAGE_LIMIT_PATH}`,
        ],
      },
    },
    {
      $inc: { [STORAGE_USAGE_PATH]: bytes },
    },
    { returnDocument: "after" }
  ).select("_id");

  if (!updated) {
    const exists = await User.exists({ _id: userId });

    if (!exists) {
      throw new AppError("user_not_found", "User not found.", 404);
    }

    throw new AppError(
      "storage_limit_exceeded",
      "Not enough storage space. Free up space and try again.",
      413
    );
  }
};

const adjustStorageUsage = async (
  userId: Types.ObjectId,
  delta: number
): Promise<void> => {
  if (delta === 0) {
    return;
  }

  await User.updateOne(
    { _id: userId },
    { $inc: { [STORAGE_USAGE_PATH]: delta } }
  );

  if (delta < 0) {
    await User.updateOne(
      { _id: userId, [STORAGE_USAGE_PATH]: { $lt: 0 } },
      { $set: { [STORAGE_USAGE_PATH]: 0 } }
    );
  }
};

export const assertOwnedMediaUrls = async (
  userId: Types.ObjectId,
  kind: Exclude<MediaKind, "avatars">,
  urls: string[]
): Promise<void> => {
  for (const url of urls) {
    const key = extractStorageKey(url);
    if (!key) {
      if (isStorageUrl(url)) {
        throw new AppError(
          "invalid_media_url",
          "Media URL is not a valid Plunt storage URL.",
          400
        );
      }
      continue;
    }

    if (!isOwnedStorageKey(key, kind, userId.toString())) {
      throw new AppError(
        "invalid_media_url",
        "Media must be uploaded to your account for this content.",
        400
      );
    }
  }
};

/**
 * Deletes storage-owned media URLs belonging to `ownerId` and subtracts
 * their sizes from the owner's used storage. External legacy URLs are
 * ignored.
 */
export const deleteOwnedMediaUrls = async (
  urls: string[],
  ownerId: Types.ObjectId
): Promise<number> => {
  const uniqueKeys = new Set<string>();

  for (const url of urls) {
    const key = extractStorageKey(url);
    if (!key) {
      continue;
    }

    if (!isAnyOwnedStorageKey(key, ownerId.toString())) {
      continue;
    }

    uniqueKeys.add(key);
  }

  let totalBytes = 0;

  for (const key of uniqueKeys) {
    try {
      totalBytes += await deleteStorageObject(key);
    } catch (error) {
      console.error(`[media] Failed to delete object ${key}:`, error);
    }
  }

  if (totalBytes > 0) {
    await adjustStorageUsage(ownerId, -totalBytes);
  }

  return totalBytes;
};

export const uploadMediaFiles = async (
  user: IUser,
  kind: Exclude<MediaKind, "avatars">,
  files: UploadedFile[]
) => {
  if (files.length === 0) {
    throw new AppError("files_required", "Select at least one image.", 400);
  }

  if (files.length > MAX_FILES_PER_UPLOAD) {
    throw new AppError(
      "too_many_files",
      `At most ${MAX_FILES_PER_UPLOAD} images can be uploaded at once.`,
      400
    );
  }

  const prepared: {
    file: UploadedFile;
    image: AllowedImageFormat;
  }[] = [];

  for (const file of files) {
    validateFileBasics(file);
    const image = await detectAllowedImage(file.buffer);
    prepared.push({ file, image });
  }

  const totalBytes = prepared.reduce(
    (total, item) => total + item.file.buffer.length,
    0
  );

  await reserveStorage(user._id, totalBytes);

  const uploaded: {
    key: string;
    url: string;
    name: string;
    size: number;
    mime: string;
    extension: string;
  }[] = [];

  try {
    for (const { file, image } of prepared) {
      const key = buildStorageKey(kind, user._id.toString(), image.extension);
      const stored = await putStorageObject(key, file.buffer, image.mime);

      uploaded.push({
        key: stored.key,
        url: stored.url,
        name: file.originalname || `image.${image.extension}`,
        size: stored.size,
        mime: image.mime,
        extension: image.extension,
      });
    }
  } catch (error) {
    for (const item of uploaded) {
      await deleteStorageObject(item.key).catch(() => {});
    }
    await adjustStorageUsage(user._id, -totalBytes).catch(() => {});
    throw error;
  }

  return {
    files: uploaded.map(item => ({
      key: item.key,
      url: item.url,
      name: item.name,
      size: item.size,
      mime: item.mime,
    })),
  };
};

export const uploadAvatar = async (
  userId: Types.ObjectId,
  file: UploadedFile | undefined
) => {
  validateFileBasics(file);

  const input = file!;
  await detectAllowedImage(input.buffer);

  let normalized: Buffer;

  try {
    normalized = await sharp(input.buffer, {
      animated: false,
      failOn: "error",
      limitInputPixels: 50_000_000,
    })
      .rotate()
      .resize(512, 512, {
        fit: "cover",
        position: "centre",
        withoutEnlargement: false,
      })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    throw new AppError("invalid_image", "Could not process image.", 400);
  }

  const currentUser = await User.findById(userId).select(
    `profile.personaleInfo.avatar ${STORAGE_USAGE_PATH} ${STORAGE_LIMIT_PATH}`
  );

  if (!currentUser) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  const oldAvatar = currentUser.profile.personaleInfo.avatar ?? "";
  const oldKey = oldAvatar ? extractStorageKey(oldAvatar) : null;
  const ownedOldKey =
    oldKey && isOwnedStorageKey(oldKey, "avatars", userId.toString())
      ? oldKey
      : null;
  const oldSize = ownedOldKey
    ? await getStorageObjectSize(ownedOldKey)
    : 0;
  const delta = normalized.length - oldSize;
  let reserved = false;

  if (delta > 0) {
    await reserveStorage(userId, delta);
    reserved = true;
  }

  const key = buildStorageKey("avatars", userId.toString(), "webp");
  let stored: { key: string; url: string; size: number };

  try {
    stored = await putStorageObject(key, normalized, "image/webp");

    try {
      await User.updateOne(
        { _id: userId },
        { $set: { "profile.personaleInfo.avatar": stored.url } }
      );
    } catch (error) {
      await deleteStorageObject(key).catch(() => {});
      throw error;
    }
  } catch (error) {
    if (reserved) {
      await adjustStorageUsage(userId, -delta).catch(() => {});
    }
    throw error;
  }

  if (delta < 0) {
    await adjustStorageUsage(userId, delta);
  }

  if (ownedOldKey) {
    await deleteStorageObject(ownedOldKey).catch(error => {
      console.error("[media] Failed to delete old avatar:", error);
    });
  }

  return { url: stored.url, avatar: stored.url };
};

export const deleteAvatar = async (userId: Types.ObjectId) => {
  const user = await User.findById(userId).select(
    "profile.personaleInfo.avatar"
  );

  if (!user) {
    throw new AppError("user_not_found", "User not found.", 404);
  }

  const oldAvatar = user.profile.personaleInfo.avatar ?? "";
  const oldKey = oldAvatar ? extractStorageKey(oldAvatar) : null;

  if (oldKey && isOwnedStorageKey(oldKey, "avatars", userId.toString())) {
    const size = await deleteStorageObject(oldKey).catch(error => {
      console.error("[media] Failed to delete avatar:", error);
      return 0;
    });

    if (size > 0) {
      await adjustStorageUsage(userId, -size);
    }
  }

  await User.updateOne(
    { _id: userId },
    { $set: { "profile.personaleInfo.avatar": "" } }
  );

  return { avatar: "" };
};

export const deleteUploadedMediaForUser = async (
  user: IUser,
  urls: string[]
) => {
  const uniqueUrls = [...new Set(urls)];
  const keys: string[] = [];

  for (const url of uniqueUrls) {
    const key = extractStorageKey(url);
    if (!key) {
      if (isStorageUrl(url)) {
        throw new AppError(
          "invalid_media_url",
          "Media URL is not a valid Plunt storage URL.",
          400
        );
      }
      continue;
    }

    if (!isAnyOwnedStorageKey(key, user._id.toString())) {
      throw new AppError(
        "forbidden",
        "You can only delete your own uploads.",
        403
      );
    }

    keys.push(key);
  }

  let totalBytes = 0;
  const deletedKeys = new Set<string>();

  for (const key of keys) {
    try {
      totalBytes += await deleteStorageObject(key);
      deletedKeys.add(key);
    } catch (error) {
      console.error(`[media] Failed to delete object ${key}:`, error);
    }
  }

  if (totalBytes > 0) {
    await adjustStorageUsage(user._id, -totalBytes);
  }

  return {
    deleted: deletedKeys.size,
    bytesFreed: totalBytes,
    urls: uniqueUrls.filter(url => {
      const key = extractStorageKey(url);
      return Boolean(key && deletedKeys.has(key));
    }),
  };
};

export type { UploadedFile as MediaUploadedFile };
