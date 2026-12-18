import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import * as ordersController from "./orders.controller";

const router = Router();

// Public (COD landing page)
router.post("/public/orders/incomplete", ordersController.captureIncompleteOrder);
router.post("/public/orders", ordersController.createPublicOrder);

// Client (authenticated)
router.get("/client/orders", requireAuth, ordersController.listClientOrders);
router.patch("/client/orders/:orderId/status", requireAuth, ordersController.updateOrderStatus);
router.post("/client/block", requireAuth, ordersController.blockEntity);

export const ordersRoutes = router;
