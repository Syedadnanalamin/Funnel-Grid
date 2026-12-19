import { apiPost } from "@/lib/core/apiClient";
export function sendOrderToSteadfast(orderId) {
    return apiPost(`/client/orders/${orderId}/courier`, { provider: "steadfast" }, {
        fallback: () => ({
            orderId,
            provider: "steadfast",
            trackingCode: `SF-${Math.floor(88232000 + Math.random() * 999)}`,
        }),
    });
}
