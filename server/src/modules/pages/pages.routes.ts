import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import * as pagesController from "./pages.controller";
import {
  createPageSchema,
  generateAiSchema,
  updatePageSettingsSchema,
} from "./pages.validation";

const router = Router();

// Client (authenticated)
router.get("/client/pages", requireAuth, pagesController.listClientPages);
router.get("/client/pages/:pageId", requireAuth, pagesController.getClientPageById);
router.post(
  "/client/pages/generate-ai",
  requireAuth,
  validateBody(generateAiSchema),
  pagesController.generatePageWithAi,
);
router.post("/client/pages", requireAuth, validateBody(createPageSchema), pagesController.createPage);
router.patch(
  "/client/pages/:pageId/settings",
  requireAuth,
  validateBody(updatePageSettingsSchema),
  pagesController.updatePageSettings,
);

// Public
router.get("/public/pages/:slug", pagesController.getPublicPageBySlug);

export const pagesRoutes = router;
