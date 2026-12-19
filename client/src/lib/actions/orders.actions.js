import { apiGet, apiPatch, apiPost } from "@/lib/core/apiClient";
import { MOCK_ORDERS } from "@/lib/mockData";
export function getClientOrders(status) {
    return apiGet("/client/orders", {
        query: { status },
        fallback: () => (status ? MOCK_ORDERS.filter((order) => order.status === status) : MOCK_ORDERS),
    });
}
export function createCodOrder(input) {
    return apiPost("/public/orders", input, {
        fallback: async () => {
            await new Promise((resolve) => setTimeout(resolve, 600));
            return { orderId: "PF-10249" };
        },
    });
}
export function captureIncompleteOrder(input) {
    return apiPost("/public/orders/incomplete", input, {
        fallback: () => ({ captured: true }),
    });
}
export function updateOrderStatus(orderId, status) {
    return apiPatch(`/client/orders/${orderId}/status`, { status }, {
        fallback: () => ({
            ...(MOCK_ORDERS.find((o) => o.id === orderId) ?? MOCK_ORDERS[0]),
            status,
        }),
    });
}
export function blockCustomer(payload) {
    return apiPost("/client/block", payload, {
        fallback: () => ({ blocked: true }),
    });
}
