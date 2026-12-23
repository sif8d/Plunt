import type { NextFunction, Request, Response } from "express";

import { AppError } from "../../errors/appError.ts";
import { feedQuerySchema } from "../post/post.validation.ts";
import * as tagService from "./tag.service.ts";
import {
  searchTagsQuerySchema,
  tagsQuerySchema,
  tagNameParamsSchema,
} from "./tag.validation.ts";

const requireUser = (req: Request) => {
  if (!req.user) {
    throw new AppError("unauthorized", "Authentication required.", 401);
  }

  return req.user;
};

const parseName = (req: Request) => {
  const params = tagNameParamsSchema.safeParse(req.params);

  if (!params.success) {
    throw new AppError("invalid_tag_name", "Invalid tag name.", 400);
  }

  return params.data.name;
};

export const getTags = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const query = tagsQuerySchema.safeParse(req.query);

    if (!query.success) {
      next(query.error);
      return;
    }

    const result = await tagService.getTags(query.data);

    res.status(200).json({
      message: "success",
      data: result.items,
      meta: result.meta,
    });
  } catch (err) {
    next(err);
  }
};

export const searchTags = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const query = searchTagsQuerySchema.safeParse(req.query);

    if (!query.success) {
      next(query.error);
      return;
    }

    const result = await tagService.searchTags(query.data);
    res.status(200).json({
      message: "success",
      data: result.items,
      meta: result.meta,
    });
  } catch (err) {
    next(err);
  }
};

export const getTag = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const name = parseName(req);
    const data = await tagService.getTag(name);

    res.status(200).json({ message: "success", data });
  } catch (err) {
    next(err);
  }
};

export const getTagPosts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const name = parseName(req);
    const query = feedQuerySchema.safeParse(req.query);

    if (!query.success) {
      next(query.error);
      return;
    }

    const result = await tagService.getTagPosts(name, req.user, query.data);

    res.status(200).json({
      message: "success",
      data: result.items,
      meta: result.meta,
    });
  } catch (err) {
    next(err);
  }
};

export const reportTag = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const name = parseName(req);
    const data = await tagService.reportTag(user, name, req.body);

    res.status(201).json({ message: "success", data });
  } catch (err) {
    next(err);
  }
};
