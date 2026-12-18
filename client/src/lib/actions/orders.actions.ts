import { apiGet, apiPatch, apiPost } from "@/lib/core/apiClient";
import { MOCK_ORDERS } from "@/lib/mockData";
import type { CodOrderInput, Order, OrderStatus } from "@/types/order";

export function getClientOrders(status?: OrderStatus): Promise<Order[]> {
  return apiGet<Order[]>("/client/orders", {
    query: { status },
    fallback: () => (status ? MOCK_ORDERS.filter((order) => order.status === status) : MOCK_ORDERS),
  });
}

export function createCodOrder(input: CodOrderInput): Promise<{ orderId: string }> {
  return apiPost<{ orderId: string }>("/public/orders", input, {
    fallback: async () => {
      await new Promise((resolve) => setTimeout(resolve, 600));
      return { orderId: "PF-10249" };
    },
  });
}

export function captureIncompleteOrder(input: Partial<CodOrderInput>): Promise<{ captured: boolean }> {
  return apiPost<{ captured: boolean }>("/public/orders/incomplete", input, {
    fallback: () => ({ captured: true }),
  });
}

export function updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
  return apiPatch<Order>(`/client/orders/${orderId}/status`, { status }, {
    fallback: () => ({
      ...(MOCK_ORDERS.find((o) => o.id === orderId) ?? MOCK_ORDERS[0]),
      status,
    }),
  });
}

export function blockCustomer(payload: {
  type: "phone" | "ip";
  value: string;
  reason?: string;
}): Promise<{ blocked: boolean }> {
  return apiPost<{ blocked: boolean }>("/client/block", payload, {
    fallback: () => ({ blocked: true }),
  });
}
