import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import * as courierService from "./courier.service";
import type { CourierProvider } from "./courier.service";
import { checkCustomerFraud } from "./fraud.service";

const VALID_PROVIDERS: CourierProvider[] = ["steadfast", "pathao", "redx"];

function parseProvider(raw: unknown): CourierProvider {
  if (typeof raw === "string" && VALID_PROVIDERS.includes(raw as CourierProvider)) {
    return raw as CourierProvider;
  }
  throw new AppError(400, "Courier provider must be one of: steadfast, pathao, redx.");
}

export async function getAllCourierConfigs(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await courierService.getAllCourierConfigs(req.authUser!.id);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function saveCourierConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const provider = parseProvider(req.params.provider);
    const body = (req.body ?? {}) as {
      credentials?: Record<string, unknown>;
      autoSendConfirmed?: boolean;
      setAsDefault?: boolean;
    };
    const data = await courierService.saveCourierConfig(req.authUser!.id, provider, body);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function testCourierConnection(req: Request, res: Response, next: NextFunction) {
  try {
    const provider = parseProvider(req.params.provider);
    const data = await courierService.testCourierConnection(req.authUser!.id, provider);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function sendToCourier(req: Request, res: Response, next: NextFunction) {
  try {
    const requested = req.body?.provider ? parseProvider(req.body.provider) : undefined;
    const data = await courierService.sendOrderToCourier(
      req.authUser!.id,
      String(req.params.orderId),
      requested,
    );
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

export async function fraudCheck(req: Request, res: Response, next: NextFunction) {
  try {
    const phone = String(req.body?.phone ?? "").trim();
    if (!phone) {
      throw new AppError(400, "Phone number is required.");
    }
    const data = await checkCustomerFraud(req.authUser!.id, phone);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function courierWebhook(req: Request, res: Response, next: NextFunction) {
  try {
    const provider = parseProvider(req.params.provider);
    const data = await courierService.handleCourierWebhook(
      provider,
      (req.body ?? {}) as Record<string, unknown>,
    );
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}
