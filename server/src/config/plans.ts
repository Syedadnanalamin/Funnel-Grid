export type PlanId = "starter" | "growth" | "pro";

export interface PlanLimits {
  id: PlanId;
  name: string;
  priceBdt: number;
  maxActivePages: number;
  aiGenLimit: number;
  /** AI credit cycle length in days */
  cycleDays: number;
}

export const PLANS: Record<PlanId, PlanLimits> = {
  starter: {
    id: "starter",
    name: "Starter",
    priceBdt: 990,
    maxActivePages: 1,
    aiGenLimit: 10,
    cycleDays: 30,
  },
  growth: {
    id: "growth",
    name: "Growth",
    priceBdt: 2490,
    maxActivePages: 3,
    aiGenLimit: 10,
    cycleDays: 30,
  },
  pro: {
    id: "pro",
    name: "Pro",
    priceBdt: 5990,
    maxActivePages: 10,
    aiGenLimit: 30,
    cycleDays: 30,
  },
};

export const DEFAULT_PLAN: PlanId = "starter";

export function getPlan(planId: string): PlanLimits {
  return PLANS[planId as PlanId] ?? PLANS[DEFAULT_PLAN];
}
