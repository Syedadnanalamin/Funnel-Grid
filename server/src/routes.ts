import { Router } from "express";
import { healthRoutes } from "./modules/health/health.routes";
import { usersRoutes } from "./modules/users/users.routes";
import { pagesRoutes } from "./modules/pages/pages.routes";
import { uploadsRoutes } from "./modules/uploads/uploads.routes";
import { integrationsRoutes } from "./modules/integrations/integrations.routes";
import { ordersRoutes } from "./modules/orders/orders.routes";
import { courierRoutes } from "./modules/courier/courier.routes";
import { notificationsRoutes } from "./modules/notifications/notifications.routes";
import { subscriptionsRoutes } from "./modules/subscriptions/subscriptions.routes";
import { adminRoutes } from "./modules/admin/admin.routes";

/** Everything here is mounted under /api/v1 */
export const apiRouter = Router();

apiRouter.use(healthRoutes);
apiRouter.use(usersRoutes);
apiRouter.use(pagesRoutes);
apiRouter.use(uploadsRoutes);
apiRouter.use(integrationsRoutes);
apiRouter.use(ordersRoutes);
apiRouter.use(courierRoutes);
apiRouter.use(notificationsRoutes);
apiRouter.use(subscriptionsRoutes);
apiRouter.use(adminRoutes);
