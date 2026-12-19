import { apiGet, apiPatch, apiPost } from "@/lib/core/apiClient";

export const getSteadfastConfig = () =>
  apiGet("/client/integrations/courier/steadfast");

export const saveSteadfastConfig = (payload) =>
  apiPatch("/client/integrations/courier/steadfast", payload);

export const sendOrderToSteadfast = (orderId) =>
  apiPost(`/client/orders/${orderId}/courier`, { provider: "steadfast" });

export const syncOrderCourierStatus = (orderId) =>
  apiPost(`/client/orders/${orderId}/courier/sync`, {});

export const syncAllCourierStatuses = () =>
  apiPost("/client/orders/courier/sync-all", {});
