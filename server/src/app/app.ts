import cors from "cors";
import express from "express";
import { env } from "../config/env.ts";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.ts";
import { chatRouter } from "./modules/chat/index.ts";
import { commentRouter } from "./modules/comment/index.ts";
import { mediaRouter } from "./modules/media/index.ts";
import { notificationRouter } from "./modules/notification/index.ts";
import { postRouter } from "./modules/post/index.ts";
import { tagRouter } from "./modules/tag/index.ts";
import { authRouter, dataRouter } from "./modules/user/index.ts";
import { resolveCorsOrigin } from "./utils/cors.ts";

const app = express();

app.use(cors({ origin: resolveCorsOrigin(), credentials: true }));
app.use(express.json());

app.use(
  "/uploads",
  express.static(env.uploadDir, {
    index: false,
    dotfiles: "deny",
    fallthrough: true,
    immutable: true,
    maxAge: "365d",
  })
);

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/data", dataRouter);
app.use("/api/v1/data", postRouter);
app.use("/api/v1/data", commentRouter);
app.use("/api/v1/data", tagRouter);
app.use("/api/v1/data", notificationRouter);
app.use("/api/v1/data", chatRouter);
app.use("/api/v1/data", mediaRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export { app };
