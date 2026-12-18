import { apiGet } from "@/lib/core/apiClient";
import { MOCK_USAGE } from "@/lib/mockData";
import type { UsageSummary } from "@/types/user";

export function getClientUsage(): Promise<UsageSummary> {
  return apiGet<UsageSummary>("/client/usage", {
    fallback: () => MOCK_USAGE,
  });
}
