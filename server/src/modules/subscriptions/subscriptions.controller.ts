import type { NextFunction, Request, Response } from "express";
import { notImplemented } from "../../utils/notImplemented";
import * as subscriptionsService from "./subscriptions.service";

export async function getClientUsage(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await subscriptionsService.getClientUsage(req.authUser!.id);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

// TODO: Admin action — change plan, renew (+30 days), add AI credits or suspend a client.
export const updateSubscription = notImplemented("subscriptions.updateSubscription");
