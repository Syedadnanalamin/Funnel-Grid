import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import * as ordersController from "./orders.controller";
import {
  blockEntitySchema,
  captureIncompleteOrderSchema,
  createPublicOrderSchema,
  updateOrderStatusSchema,
} from "./orders.validation";

const router = Router();

// Public (COD landing page)
router.post(
  "/public/orders/incomplete",
  validateBody(captureIncompleteOrderSchema),
  ordersController.captureIncompleteOrder,
);
router.post(
  "/public/orders",
  validateBody(createPublicOrderSchema),
  ordersController.createPublicOrder,
);

// Client (authenticated)
router.get("/client/orders", requireAuth, ordersController.listClientOrders);
router.get("/client/incomplete-orders", requireAuth, ordersController.listIncompleteOrders);
router.delete("/client/incomplete-orders/:orderId", requireAuth, ordersController.deleteIncompleteOrder);
router.get("/client/orders/stats", requireAuth, ordersController.getClientDashboardStats);
router.patch(
  "/client/orders/:orderId/status",
  requireAuth,
  validateBody(updateOrderStatusSchema),
  ordersController.updateOrderStatus,
);
router.post("/client/block", requireAuth, validateBody(blockEntitySchema), ordersController.blockEntity);

export const ordersRoutes = router;
