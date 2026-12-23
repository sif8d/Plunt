import { Router } from "express";

import { auth, optionalAuth } from "../../middlewares/auth.ts";
import { validate } from "../../middlewares/validate.ts";
import * as postController from "./post.controller.ts";
import {
  createPostSchema,
  reportPostSchema,
  updatePostSchema,
} from "./post.validation.ts";

const postRouter = Router();

postRouter.get("/posts", optionalAuth, postController.getFeed);
postRouter.get("/me/posts", auth, postController.getMyPosts);
postRouter.get(
  "/users/:username/posts",
  optionalAuth,
  postController.getUserPosts
);
postRouter.get("/posts/search", optionalAuth, postController.searchPosts);
postRouter.post(
  "/posts/:postId/view",
  optionalAuth,
  postController.markPostViewed
);
postRouter.get("/posts/:postId", optionalAuth, postController.getPost);

postRouter.post(
  "/posts/:postId/report",
  auth,
  validate(reportPostSchema),
  postController.reportPost
);

postRouter.post(
  "/posts",
  auth,
  validate(createPostSchema),
  postController.createPost
);
postRouter.patch(
  "/posts/:postId",
  auth,
  validate(updatePostSchema),
  postController.updatePost
);
postRouter.delete("/posts/:postId", auth, postController.deletePost);

postRouter.post("/posts/:postId/like", auth, postController.likePost);
postRouter.delete("/posts/:postId/like", auth, postController.unlikePost);
postRouter.post("/posts/:postId/dislike", auth, postController.dislikePost);
postRouter.delete(
  "/posts/:postId/dislike",
  auth,
  postController.undislikePost
);
postRouter.post("/posts/:postId/save", auth, postController.savePost);
postRouter.delete("/posts/:postId/save", auth, postController.unsavePost);

export { postRouter };
