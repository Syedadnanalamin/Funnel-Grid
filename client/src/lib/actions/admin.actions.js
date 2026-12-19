import { apiGet, apiPatch } from "@/lib/core/apiClient";
import { MOCK_CLIENTS } from "@/lib/mockData";
export function getAdminClients() {
    return apiGet("/admin/clients", {
        fallback: () => MOCK_CLIENTS,
    });
}
export function getAdminPages() {
    return apiGet("/admin/pages");
}
export function updateClientSubscription(userId, payload) {
    return apiPatch(`/admin/subscriptions/${userId}`, payload, {
        fallback: () => ({ updated: true }),
    });
}
