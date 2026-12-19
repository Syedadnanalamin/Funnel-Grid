import { apiGet, apiPatch, apiPost } from "@/lib/core/apiClient";

export const getAllCourierConfigs = () =>
  apiGet("/client/integrations/couriers");

export const saveCourierConfig = (provider, payload) =>
  apiPatch(`/client/integrations/courier/${provider}`, payload);

export const testCourierConnection = (provider) =>
  apiPost(`/client/integrations/courier/${provider}/test`, {});

export const sendOrderToCourier = (orderId, provider) =>
  apiPost(`/client/orders/${orderId}/courier`, provider ? { provider } : {});

export const syncOrderCourierStatus = (orderId) =>
  apiPost(`/client/orders/${orderId}/courier/sync`, {});

export const syncAllCourierStatuses = () =>
  apiPost("/client/orders/courier/sync-all", {});

export const checkPhoneFraud = (phone) =>
  apiPost("/client/orders/fraud-check", { phone });
