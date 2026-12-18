import { apiGet } from "@/lib/core/apiClient";
import type { AppUser } from "@/types/user";

/** Fetch the authenticated user + role from Express (`GET /api/v1/me` — live). */
export function getCurrentUser(): Promise<AppUser> {
  return apiGet<AppUser>("/me");
}
