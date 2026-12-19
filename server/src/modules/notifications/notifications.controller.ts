import type { NextFunction, Request, Response } from "express";
import * as notificationsService from "./notifications.service";

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 25;
    const data = await notificationsService.listNotifications(
      req.authUser!.id,
      Number.isFinite(limit) ? limit : 25,
    );
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function markRead(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ success: false, message: "Invalid notification ID" });
      return;
    }
    const data = await notificationsService.markNotificationRead(req.authUser!.id, id);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function markAllRead(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await notificationsService.markAllNotificationsRead(req.authUser!.id);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function clearAll(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await notificationsService.clearNotifications(req.authUser!.id);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}
