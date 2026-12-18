import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import * as courierController from "./courier.controller";

const router = Router();

router.post("/client/orders/:orderId/courier", requireAuth, courierController.sendToCourier);

export const courierRoutes = router;
