import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import * as integrationsController from "./integrations.controller";
import { publicMetaTrackSchema, saveMetaTrackingSchema } from "./integrations.validation";

const router = Router();

// Client Meta Pixel + CAPI configuration
router.get("/client/integrations/meta-capi", requireAuth, integrationsController.getMetaTracking);
router.patch(
  "/client/integrations/meta-capi",
  requireAuth,
  validateBody(saveMetaTrackingSchema),
  integrationsController.saveMetaTracking,
);
router.post("/client/integrations/meta-capi/test", requireAuth, integrationsController.sendMetaTestEvent);

// Public server-side event mirror (called alongside browser Pixel with shared event_id)
router.post(
  "/public/tracking/meta",
  validateBody(publicMetaTrackSchema),
  integrationsController.trackPublicMetaEvent,
);

export const integrationsRoutes = router;
