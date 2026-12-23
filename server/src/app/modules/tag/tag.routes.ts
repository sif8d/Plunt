import { Router } from "express";

import { auth, optionalAuth } from "../../middlewares/auth.ts";
import { validate } from "../../middlewares/validate.ts";
import * as tagController from "./tag.controller.ts";
import { reportTagSchema } from "./tag.validation.ts";

const tagRouter = Router();

tagRouter.get("/tags", optionalAuth, tagController.getTags);
tagRouter.get("/tags/search", optionalAuth, tagController.searchTags);
tagRouter.get("/tags/:name/posts", optionalAuth, tagController.getTagPosts);
tagRouter.get("/tags/:name", optionalAuth, tagController.getTag);

tagRouter.post(
  "/tags/:name/report",
  auth,
  validate(reportTagSchema),
  tagController.reportTag
);

export { tagRouter };
