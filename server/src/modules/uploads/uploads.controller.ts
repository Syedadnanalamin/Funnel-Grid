import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import { uploadImageBuffer } from "./uploads.service";

export async function uploadImage(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      throw new AppError(400, "No image file provided. Send multipart/form-data with field name 'file'.");
    }

    const data = await uploadImageBuffer(req.authUser!.id, req.file.buffer);
    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}
