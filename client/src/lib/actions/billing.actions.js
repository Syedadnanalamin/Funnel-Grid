import { apiGet } from "@/lib/core/apiClient";
import { MOCK_USAGE } from "@/lib/mockData";
export function getClientUsage() {
    return apiGet("/client/usage", {
        fallback: () => MOCK_USAGE,
    });
}
