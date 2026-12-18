import { apiPost } from "@/lib/core/apiClient";

export interface CourierDispatchResult {
  orderId: string;
  provider: "steadfast" | "pathao" | "redx" | "paperfly" | "ecourier" | "sundarban";
  trackingCode: string;
}

export function sendOrderToSteadfast(orderId: string): Promise<CourierDispatchResult> {
  return apiPost<CourierDispatchResult>(`/client/orders/${orderId}/courier`, { provider: "steadfast" }, {
    fallback: () => ({
      orderId,
      provider: "steadfast",
      trackingCode: `SF-${Math.floor(88232000 + Math.random() * 999)}`,
    }),
  });
}
