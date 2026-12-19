import type { NextFunction, Request, Response } from "express";
import * as courierService from "./courier.service";

export async function getSteadfastConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await courierService.getSteadfastConfig(req.authUser!.id);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function saveSteadfastConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const body = req.body as {
      credentials?: { apiKey?: string; secretKey?: string; baseUrl?: string };
      apiKey?: string;
      secretKey?: string;
      baseUrl?: string;
      autoSendConfirmed?: boolean;
    };
    const data = await courierService.saveSteadfastConfig(req.authUser!.id, {
      apiKey: body.credentials?.apiKey ?? body.apiKey,
      secretKey: body.credentials?.secretKey ?? body.secretKey,
      baseUrl: body.credentials?.baseUrl ?? body.baseUrl,
      autoSendConfirmed: body.autoSendConfirmed,
    });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function sendToCourier(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await courierService.sendOrderToCourier(req.authUser!.id, String(req.params.orderId));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function syncOrderCourier(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await courierService.syncSingleOrderCourier(req.authUser!.id, String(req.params.orderId));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function syncAllShipped(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await courierService.syncAllShippedOrders(req.authUser!.id);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function steadfastWebhook(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await courierService.handleSteadfastWebhook((req.body ?? {}) as Record<string, unknown>);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}
