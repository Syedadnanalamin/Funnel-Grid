import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/core/apiClient";

export const getClientOrders = (status, search) =>
  apiGet("/client/orders", { query: { status, search } });

export const getIncompleteOrders = (search) =>
  apiGet("/client/incomplete-orders", { query: { search } });

export const deleteIncompleteOrder = (orderId) =>
  apiDelete(`/client/incomplete-orders/${orderId}`);

export const getDashboardStats = () =>
  apiGet("/client/orders/stats");

export const createCodOrder = (input) =>
  apiPost("/public/orders", input);

export const captureIncompleteOrder = (input) =>
  apiPost("/public/orders/incomplete", input);

export const updateOrderStatus = (orderId, status) =>
  apiPatch(`/client/orders/${orderId}/status`, { status });

export const getBlockedCustomers = () =>
  apiGet("/client/blocked");

export const blockCustomer = (payload) =>
  apiPost("/client/block", payload);

export const unblockCustomer = (payload) =>
  apiPost("/client/unblock", payload);
