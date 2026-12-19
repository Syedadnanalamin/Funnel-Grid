import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import * as notificationsController from "./notifications.controller";

const router = Router();

router.get("/client/notifications", requireAuth, notificationsController.list);
router.patch("/client/notifications/read-all", requireAuth, notificationsController.markAllRead);
router.patch("/client/notifications/:id/read", requireAuth, notificationsController.markRead);
router.delete("/client/notifications/clear", requireAuth, notificationsController.clearAll);

export const notificationsRoutes = router;
