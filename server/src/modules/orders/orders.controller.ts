import type { NextFunction, Request, Response } from "express";
import * as ordersService from "./orders.service";
import type {
  BlockEntityInput,
  CaptureIncompleteOrderInput,
  CreatePublicOrderInput,
  UnblockEntityInput,
  UpdateOrderStatusInput,
} from "./orders.validation";

function getClientMeta(req: Request) {
  const forwarded = req.headers["x-forwarded-for"];
  const ip =
    (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(",")[0]?.trim()) ||
    req.ip ||
    null;
  const userAgent = req.headers["user-agent"] ?? null;
  return { ip, userAgent };
}

export async function captureIncompleteOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await ordersService.captureIncompleteOrder(
      req.body as CaptureIncompleteOrderInput,
      getClientMeta(req),
    );
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function createPublicOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await ordersService.createPublicOrder(
      req.body as CreatePublicOrderInput,
      getClientMeta(req),
    );
    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function listClientOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const status = typeof req.query.status === "string" ? req.query.status : undefined;
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const data = await ordersService.listClientOrders(req.authUser!.id, { status, search });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function listIncompleteOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const data = await ordersService.listIncompleteOrders(req.authUser!.id, search);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function deleteIncompleteOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await ordersService.deleteIncompleteOrder(req.authUser!.id, String(req.params.orderId));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getClientDashboardStats(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await ordersService.getClientDashboardStats(req.authUser!.id);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await ordersService.updateOrderStatus(
      req.authUser!.id,
      String(req.params.orderId),
      req.body as UpdateOrderStatusInput,
    );
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function blockEntity(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await ordersService.blockEntity(req.authUser!.id, req.body as BlockEntityInput);
    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function unblockEntity(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await ordersService.unblockEntity(req.authUser!.id, req.body as UnblockEntityInput);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function listBlockedEntities(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await ordersService.listBlockedEntities(req.authUser!.id);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}
