import { Router } from "express";

import { auth, optionalAuth } from "../../middlewares/auth.ts";
import { validate } from "../../middlewares/validate.ts";
import * as commentController from "./comment.controller.ts";
import {
  createCommentSchema,
  updateCommentSchema,
} from "./comment.validation.ts";

const commentRouter = Router();

commentRouter.post(
  "/posts/:postId/comments",
  auth,
  validate(createCommentSchema),
  commentController.createComment
);
commentRouter.get(
  "/posts/:postId/comments",
  optionalAuth,
  commentController.getPostComments
);
commentRouter.get(
  "/comments/:commentId/replies",
  optionalAuth,
  commentController.getCommentReplies
);

commentRouter.patch(
  "/comments/:commentId",
  auth,
  validate(updateCommentSchema),
  commentController.updateComment
);
commentRouter.delete(
  "/comments/:commentId",
  auth,
  commentController.deleteComment
);

commentRouter.post(
  "/comments/:commentId/like",
  auth,
  commentController.likeComment
);
commentRouter.delete(
  "/comments/:commentId/like",
  auth,
  commentController.unlikeComment
);
commentRouter.post(
  "/comments/:commentId/dislike",
  auth,
  commentController.dislikeComment
);
commentRouter.delete(
  "/comments/:commentId/dislike",
  auth,
  commentController.undislikeComment
);

export { commentRouter };
