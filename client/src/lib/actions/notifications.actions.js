import { apiDelete, apiGet, apiPatch } from "@/lib/core/apiClient";

export const getNotifications = (limit = 25) =>
  apiGet("/client/notifications", { query: { limit } });

export const markNotificationRead = (id) =>
  apiPatch(`/client/notifications/${id}/read`, {});

export const markAllNotificationsRead = () =>
  apiPatch("/client/notifications/read-all", {});

export const clearAllNotifications = () =>
  apiDelete("/client/notifications/clear");
