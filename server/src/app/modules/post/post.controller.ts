import type { NextFunction, Request, Response } from "express";

import { AppError } from "../../errors/appError.ts";
import { paginationParamsSchema, usernameParamsSchema } from "../user/user.validation.ts";
import * as postService from "./post.service.ts";
import {
  createPostSchema,
  feedQuerySchema,
  postIdParamsSchema,
  searchPostsQuerySchema,
  updatePostSchema,
} from "./post.validation.ts";

const requireUser = (req: Request) => {
  if (!req.user) {
    throw new AppError("unauthorized", "Authentication required.", 401);
  }

  return req.user;
};

const parsePostId = (req: Request) => {
  const params = postIdParamsSchema.safeParse(req.params);

  if (!params.success) {
    throw new AppError("invalid_post_id", "Invalid post id.", 400);
  }

  return params.data.postId;
};

const parsePagination = (req: Request) => {
  const pagination = paginationParamsSchema.safeParse(req.query);

  if (!pagination.success) {
    return pagination;
  }

  return pagination;
};

export const createPost = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const data = await postService.createPost(user, req.body);
    res.status(201).json({ message: "success", data });
  } catch (err) {
    next(err);
  }
};

export const updatePost = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const postId = parsePostId(req);
    const data = await postService.updatePost(user, postId, req.body);
    res.status(200).json({ message: "success", data });
  } catch (err) {
    next(err);
  }
};

export const deletePost = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const postId = parsePostId(req);
    await postService.deletePost(user, postId);
    res.status(200).json({ message: "success" });
  } catch (err) {
    next(err);
  }
};

export const reportPost = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const postId = parsePostId(req);
    const data = await postService.reportPost(user, postId, req.body);
    res.status(201).json({ message: "success", data });
  } catch (err) {
    next(err);
  }
};

export const getPost = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const postId = parsePostId(req);
    const data = await postService.getPost(postId, req.user);
    res.status(200).json({ message: "success", data });
  } catch (err) {
    next(err);
  }
};

export const markPostViewed = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const postId = parsePostId(req);
    const data = await postService.markPostViewed(postId, req.user);
    res.status(200).json({ message: "success", data });
  } catch (err) {
    next(err);
  }
};

export const searchPosts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const query = searchPostsQuerySchema.safeParse(req.query);

    if (!query.success) {
      next(query.error);
      return;
    }

    const result = await postService.searchPosts(query.data, req.user);
    res.status(200).json({
      message: "success",
      data: result.items,
      meta: result.meta,
    });
  } catch (err) {
    next(err);
  }
};

export const getFeed = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const query = feedQuerySchema.safeParse(req.query);

    if (!query.success) {
      next(query.error);
      return;
    }

    const result = await postService.getFeed(query.data, req.user);
    res.status(200).json({
      message: "success",
      data: result.items,
      meta: result.meta,
    });
  } catch (err) {
    next(err);
  }
};

export const getMyPosts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const pagination = parsePagination(req);

    if (!pagination.success) {
      next(pagination.error);
      return;
    }

    const result = await postService.getMyPosts(user, pagination.data);
    res.status(200).json({
      message: "success",
      data: result.items,
      meta: result.meta,
    });
  } catch (err) {
    next(err);
  }
};

export const getUserPosts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const params = usernameParamsSchema.safeParse(req.params);

    if (!params.success) {
      throw new AppError("invalid_username", "Invalid username.", 400);
    }

    const pagination = parsePagination(req);

    if (!pagination.success) {
      next(pagination.error);
      return;
    }

    const result = await postService.getUserPosts(
      params.data.username,
      req.user,
      pagination.data
    );

    res.status(200).json({
      message: "success",
      data: result.items,
      meta: result.meta,
    });
  } catch (err) {
    next(err);
  }
};

const reactionHandler =
  (action: (user: NonNullable<Request["user"]>, postId: string) => Promise<unknown>) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = requireUser(req);
      const postId = parsePostId(req);
      const data = await action(user, postId);
      res.status(200).json({ message: "success", data });
    } catch (err) {
      next(err);
    }
  };

export const likePost = reactionHandler(postService.likePost);
export const unlikePost = reactionHandler(postService.unlikePost);
export const dislikePost = reactionHandler(postService.dislikePost);
export const undislikePost = reactionHandler(postService.undislikePost);
export const savePost = reactionHandler(postService.savePost);
export const unsavePost = reactionHandler(postService.unsavePost);
