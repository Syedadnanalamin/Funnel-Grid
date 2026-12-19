import type { NextFunction, Request, Response } from "express";
import * as integrationsService from "./integrations.service";
import type { PublicMetaTrackInput, SaveMetaTrackingInput } from "./integrations.validation";

function getClientMeta(req: Request) {
  const forwarded = req.headers["x-forwarded-for"];
  const ip =
    (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(",")[0]?.trim()) ||
    req.ip ||
    null;
  const userAgent = req.headers["user-agent"] ?? null;
  return { ip, userAgent };
}

export async function getMetaTracking(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await integrationsService.getMetaTracking(req.authUser!.id);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function saveMetaTracking(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await integrationsService.saveMetaTracking(
      req.authUser!.id,
      req.body as SaveMetaTrackingInput,
    );
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function sendMetaTestEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await integrationsService.sendMetaTestEvent(req.authUser!.id, getClientMeta(req));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function trackPublicMetaEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await integrationsService.trackPublicMetaEvent(
      req.body as PublicMetaTrackInput,
      getClientMeta(req),
    );
    res.json({ success: true, data });
  } catch (error) {
    // Public tracking failures should not break shopper UX
    console.warn("Meta CAPI public track warning:", error instanceof Error ? error.message : error);
    res.json({ success: true, data: { sent: false } });
  }
}
