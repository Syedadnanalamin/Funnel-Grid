import { apiGet, apiPatch } from "@/lib/core/apiClient";
import { MOCK_ALL_PAGES, MOCK_CLIENTS } from "@/lib/mockData";
import type { LandingPage } from "@/types/landingPage";
import type { AdminClientRow, PlanId } from "@/types/user";

export function getAdminClients(): Promise<AdminClientRow[]> {
  return apiGet<AdminClientRow[]>("/admin/clients", {
    fallback: () => MOCK_CLIENTS,
  });
}

export function getAdminPages(): Promise<LandingPage[]> {
  return apiGet<LandingPage[]>("/admin/pages", {
    fallback: () => MOCK_ALL_PAGES,
  });
}

export function updateClientSubscription(
  userId: string,
  payload: {
    plan?: PlanId;
    renewDays?: number;
    addAiCredits?: number;
    status?: "active" | "suspended";
  },
): Promise<{ updated: boolean }> {
  return apiPatch<{ updated: boolean }>(`/admin/subscriptions/${userId}`, payload, {
    fallback: () => ({ updated: true }),
  });
}
