/**
 * API layer. Every function currently resolves mock data so the UI is fully navigable.
 * Swap each body for the real `request()` call when the matching Express route is implemented.
 */
import { API_URL } from "./config";
import {
  MOCK_ALL_PAGES,
  MOCK_CLIENTS,
  MOCK_ORDERS,
  MOCK_PAGES,
  MOCK_USAGE,
} from "./mockData";
import type { LandingPage, PageGeneratorInput } from "@/types/landingPage";
import type { CodOrderInput, Order, OrderStatus } from "@/types/order";
import type { AdminClientRow, AppUser, UsageSummary } from "@/types/user";

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Authenticated fetch against the Express API (sends Better Auth session cookie). */
export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...init.headers },
  });
  const body = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;
  if (!res.ok || !body?.success) {
    throw new ApiError(res.status, body?.message ?? `Request failed (${res.status})`);
  }
  return body.data;
}

/* --------------------------------- Users --------------------------------- */

/** Live endpoint — implemented on the server. */
export function getMe(): Promise<AppUser> {
  return request<AppUser>("/api/v1/me");
}

/* --------------------------------- Pages --------------------------------- */

export async function getClientPages(): Promise<LandingPage[]> {
  // TODO: return request<LandingPage[]>("/api/v1/client/pages");
  return MOCK_PAGES;
}

export async function getPageById(id: string): Promise<LandingPage | undefined> {
  // TODO: dedicated endpoint, e.g. GET /api/v1/client/pages/:pageId
  return MOCK_PAGES.find((page) => page.id === id);
}

export async function getPublicPage(slug: string): Promise<LandingPage | undefined> {
  // TODO: return request<LandingPage>(`/api/v1/public/pages/${slug}`);
  return MOCK_ALL_PAGES.find((page) => page.slug === slug);
}

export async function generatePageWithAi(input: PageGeneratorInput): Promise<LandingPage> {
  // TODO: return request<LandingPage>("/api/v1/client/pages/generate-ai", { method: "POST", body: JSON.stringify(input) });
  void input;
  return MOCK_PAGES[0];
}

/* --------------------------------- Orders -------------------------------- */

export async function getClientOrders(status?: OrderStatus): Promise<Order[]> {
  // TODO: return request<Order[]>(`/api/v1/client/orders?status=${status ?? ""}`);
  return status ? MOCK_ORDERS.filter((order) => order.status === status) : MOCK_ORDERS;
}

export async function submitCodOrder(input: CodOrderInput): Promise<{ orderId: string }> {
  // TODO: return request<{ orderId: string }>("/api/v1/public/orders", { method: "POST", body: JSON.stringify(input) });
  void input;
  await new Promise((resolve) => setTimeout(resolve, 700));
  return { orderId: "PF-10249" };
}

/* ------------------------------ Subscriptions ---------------------------- */

export async function getUsage(): Promise<UsageSummary> {
  // TODO: return request<UsageSummary>("/api/v1/client/usage");
  return MOCK_USAGE;
}

/* --------------------------------- Admin --------------------------------- */

export async function getAdminClients(): Promise<AdminClientRow[]> {
  // TODO: return request<AdminClientRow[]>("/api/v1/admin/clients");
  return MOCK_CLIENTS;
}

export async function getAdminPages(): Promise<LandingPage[]> {
  // TODO: return request<LandingPage[]>("/api/v1/admin/pages");
  return MOCK_ALL_PAGES;
}
