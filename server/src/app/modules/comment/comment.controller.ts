import type { NextFunction, Request, Response } from "express";

import { AppError } from "../../errors/appError.ts";
import * as commentService from "./comment.service.ts";
import {
  commentIdParamsSchema,
  commentsQuerySchema,
  postIdParamsSchema,
} from "./comment.validation.ts";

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

const parseCommentId = (req: Request) => {
  const params = commentIdParamsSchema.safeParse(req.params);

  if (!params.success) {
    throw new AppError("invalid_comment_id", "Invalid comment id.", 400);
  }

  return params.data.commentId;
};

const parseQuery = (req: Request) => commentsQuerySchema.safeParse(req.query);

export const createComment = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const postId = parsePostId(req);
    const data = await commentService.createComment(user, postId, req.body);
    res.status(201).json({ message: "success", data });
  } catch (err) {
    next(err);
  }
};

export const getPostComments = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const postId = parsePostId(req);
    const query = parseQuery(req);

    if (!query.success) {
      next(query.error);
      return;
    }

    const result = await commentService.getPostComments(
      postId,
      req.user,
      query.data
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

export const getCommentReplies = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const commentId = parseCommentId(req);
    const query = parseQuery(req);

    if (!query.success) {
      next(query.error);
      return;
    }

    const result = await commentService.getCommentReplies(
      commentId,
      req.user,
      query.data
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

export const updateComment = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const commentId = parseCommentId(req);
    const data = await commentService.updateComment(
      user,
      commentId,
      req.body
    );
    res.status(200).json({ message: "success", data });
  } catch (err) {
    next(err);
  }
};

export const deleteComment = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = requireUser(req);
    const commentId = parseCommentId(req);
    const result = await commentService.deleteComment(user, commentId);
    res.status(200).json({ message: "success", data: result });
  } catch (err) {
    next(err);
  }
};

const reactionHandler =
  (
    action: (
      user: NonNullable<Request["user"]>,
      commentId: string
    ) => Promise<unknown>
  ) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = requireUser(req);
      const commentId = parseCommentId(req);
      const data = await action(user, commentId);
      res.status(200).json({ message: "success", data });
    } catch (err) {
      next(err);
    }
  };

export const likeComment = reactionHandler(commentService.likeComment);
export const unlikeComment = reactionHandler(commentService.unlikeComment);
export const dislikeComment = reactionHandler(commentService.dislikeComment);
export const undislikeComment = reactionHandler(
  commentService.undislikeComment
);
