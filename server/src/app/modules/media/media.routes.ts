import { Router, type RequestHandler } from "express";
import multer from "multer";

import { AppError } from "../../errors/appError.ts";
import { auth } from "../../middlewares/auth.ts";
import * as mediaController from "./media.controller.ts";
import {
  MAX_FILES_PER_UPLOAD,
  MAX_UPLOAD_BYTES,
} from "./media.service.ts";

const mediaRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: MAX_FILES_PER_UPLOAD,
    fields: 5,
  },
});

const uploadFiles = upload.fields([
  { name: "files", maxCount: MAX_FILES_PER_UPLOAD },
  { name: "file", maxCount: 1 },
]);

const uploadAvatarFile = upload.single("file");

const handleUpload =
  (middleware: RequestHandler, maxFiles: number): RequestHandler =>
  (req, res, next) => {
    middleware(req, res, (error: unknown) => {
      if (!error) {
        next();
        return;
      }

      if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
          next(
            new AppError(
              "file_too_large",
              "Each image must be 2 MB or smaller.",
              413
            )
          );
          return;
        }

        if (
          error.code === "LIMIT_FILE_COUNT" ||
          error.code === "LIMIT_UNEXPECTED_FILE"
        ) {
          next(
            new AppError(
              "too_many_files",
              maxFiles === 1
                ? "Upload a single image."
                : `At most ${maxFiles} images can be uploaded at once.`,
              400
            )
          );
          return;
        }

        next(new AppError("invalid_upload", error.message, 400));
        return;
      }

      next(error);
    });
  };

mediaRouter.post(
  "/media/upload",
  auth,
  handleUpload(uploadFiles, MAX_FILES_PER_UPLOAD),
  mediaController.uploadMedia
);
mediaRouter.delete("/media", auth, mediaController.deleteMedia);
mediaRouter.post(
  "/me/avatar",
  auth,
  handleUpload(uploadAvatarFile, 1),
  mediaController.uploadAvatar
);
mediaRouter.delete("/me/avatar", auth, mediaController.deleteAvatar);

export { mediaRouter };
