import { apiGet } from "@/lib/core/apiClient";
/** Fetch the authenticated user + role from Express (`GET /api/v1/me` — live). */
export function getCurrentUser() {
    return apiGet("/me");
}
