import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import * as pagesController from "./pages.controller";

const router = Router();

// Client (authenticated)
router.get("/client/pages", requireAuth, pagesController.listClientPages);
router.post("/client/pages/generate-ai", requireAuth, pagesController.generatePageWithAi);
router.post("/client/pages", requireAuth, pagesController.createPage);
router.patch("/client/pages/:pageId/settings", requireAuth, pagesController.updatePageSettings);

// Public
router.get("/public/pages/:slug", pagesController.getPublicPageBySlug);

export const pagesRoutes = router;
