import { Router } from "express";
import { requireRole } from "../../middlewares/auth.middleware";
import * as adminController from "./admin.controller";

const router = Router();

router.get("/admin/clients", requireRole("admin"), adminController.listClients);
router.get("/admin/pages", requireRole("admin"), adminController.listAllPages);

export const adminRoutes = router;
