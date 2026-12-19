import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import * as courierController from "./courier.controller";

const router = Router();

// Steadfast configuration
router.get("/client/integrations/courier/steadfast", requireAuth, courierController.getSteadfastConfig);
router.patch("/client/integrations/courier/steadfast", requireAuth, courierController.saveSteadfastConfig);

// Order dispatch & status sync
router.post("/client/orders/courier/sync-all", requireAuth, courierController.syncAllShipped);
router.post("/client/orders/:orderId/courier", requireAuth, courierController.sendToCourier);
router.post("/client/orders/:orderId/courier/sync", requireAuth, courierController.syncOrderCourier);

// Steadfast real-time delivery status webhook
router.post("/public/webhooks/steadfast", courierController.steadfastWebhook);

export const courierRoutes = router;
