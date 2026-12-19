import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import * as courierController from "./courier.controller";

const router = Router();

// All 3 courier configs (steadfast, pathao, redx)
router.get("/client/integrations/couriers", requireAuth, courierController.getAllCourierConfigs);
router.patch("/client/integrations/courier/:provider", requireAuth, courierController.saveCourierConfig);
router.post("/client/integrations/courier/:provider/test", requireAuth, courierController.testCourierConnection);

// Order dispatch, fraud check & live status sync
router.post("/client/orders/fraud-check", requireAuth, courierController.fraudCheck);
router.post("/client/orders/courier/sync-all", requireAuth, courierController.syncAllShipped);
router.post("/client/orders/:orderId/courier", requireAuth, courierController.sendToCourier);
router.post("/client/orders/:orderId/courier/sync", requireAuth, courierController.syncOrderCourier);

// Public webhooks for Steadfast, Pathao, and RedX
router.post("/public/webhooks/:provider", courierController.courierWebhook);

export const courierRoutes = router;
