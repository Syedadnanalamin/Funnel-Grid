import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../../middlewares/auth.middleware";
import { AppError } from "../../utils/AppError";
import * as uploadsController from "./uploads.controller";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      cb(new AppError(400, "Only image files (PNG, JPG, WebP) are allowed."));
      return;
    }
    cb(null, true);
  },
});

const router = Router();

router.post("/client/uploads", requireAuth, upload.single("file"), uploadsController.uploadImage);

export const uploadsRoutes = router;
