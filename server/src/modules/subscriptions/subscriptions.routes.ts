import { Router } from "express";
import { requireAuth, requireRole } from "../../middlewares/auth.middleware";
import * as subscriptionsController from "./subscriptions.controller";

const router = Router();

router.get("/client/usage", requireAuth, subscriptionsController.getClientUsage);
router.patch(
  "/admin/subscriptions/:userId",
  requireRole("admin"),
  subscriptionsController.updateSubscription,
);

export const subscriptionsRoutes = router;
