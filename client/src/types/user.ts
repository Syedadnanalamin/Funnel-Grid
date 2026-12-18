export type UserRole = "client" | "admin";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
}

export type PlanId = "starter" | "growth" | "pro";

export interface Plan {
  id: PlanId;
  name: string;
  priceBdt: number;
  maxActivePages: number;
  aiGenLimit: number;
  description: string;
  features: string[];
  highlighted?: boolean;
}

export interface UsageSummary {
  plan: PlanId;
  activePagesUsed: number;
  maxActivePages: number;
  aiGenUsed: number;
  aiGenLimit: number;
  renewsAt: string; // ISO date
  aiCycleResetAt: string; // ISO date
}

export type ClientStatus = "active" | "expiring" | "expired" | "suspended";

export interface AdminClientRow {
  id: string;
  name: string;
  businessName: string;
  email: string;
  phone: string;
  plan: PlanId;
  pagesUsed: number;
  maxPages: number;
  aiUsed: number;
  aiLimit: number;
  expiresAt: string; // ISO date
  status: ClientStatus;
}
