import type { NextFunction, Request, Response } from "express";

import { AppError } from "../../errors/appError.ts";
import * as mediaService from "./media.service.ts";
import type { UploadedFile } from "./media.service.ts";
import {
  deleteMediaSchema,
  uploadMediaBodySchema,
} from "./media.validation.ts";

const requireUser = (req: Request) => {
  if (!req.user) {
    throw new AppError("unauthorized", "Authentication required.", 401);
  }

  return req.user;
};

const normalizeFiles = (req: Request): UploadedFile[] => {
  const files = req.files;

  if (!files) {
    return [];
  }

  if (Array.isArray(files)) {
    return files as unknown as UploadedFile[];
  }

  return Object.values(files).flat() as unknown as UploadedFile[];
};

export const uploadMedia = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const body = uploadMediaBodySchema.safeParse(req.body);

    if (!body.success) {
      next(body.error);
      return;
    }

    const files = normalizeFiles(req);
    const result = await mediaService.uploadMediaFiles(
      user,
      body.data.kind,
      files
    );

    res.status(201).json({ message: "success", data: result });
  } catch (error) {
    next(error);
  }
};

export const deleteMedia = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const body = deleteMediaSchema.safeParse(req.body);

    if (!body.success) {
      next(body.error);
      return;
    }

    const result = await mediaService.deleteUploadedMediaForUser(
      user,
      body.data.urls
    );

    res.status(200).json({ message: "success", data: result });
  } catch (error) {
    next(error);
  }
};

export const uploadAvatar = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const file = req.file as unknown as UploadedFile | undefined;
    const result = await mediaService.uploadAvatar(user._id, file);

    res.status(200).json({ message: "success", data: result });
  } catch (error) {
    next(error);
  }
};

export const deleteAvatar = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const result = await mediaService.deleteAvatar(user._id);

    res.status(200).json({ message: "success", data: result });
  } catch (error) {
    next(error);
  }
};
