import { pool } from "../../config/db";
import { DEFAULT_PLAN, getPlan, type PlanId } from "../../config/plans";

export interface SubscriptionRow {
  id: number;
  user_id: string;
  plan: PlanId;
  status: "active" | "expired" | "suspended";
  max_active_pages: number;
  ai_gen_limit: number;
  ai_gen_used: number;
  ai_cycle_reset_at: Date;
  expires_at: Date;
}

/**
 * Ensures every authenticated user has a subscription row (auto-provisions Starter on first use).
 */
export async function ensureSubscription(userId: string): Promise<SubscriptionRow> {
  const existing = await pool.query<SubscriptionRow>(
    `SELECT * FROM subscriptions WHERE user_id = $1 LIMIT 1`,
    [userId],
  );

  if (existing.rowCount && existing.rows[0]) {
    return existing.rows[0];
  }

  const starter = getPlan(DEFAULT_PLAN);
  const created = await pool.query<SubscriptionRow>(
    `INSERT INTO subscriptions (user_id, plan, status, max_active_pages, ai_gen_limit, ai_gen_used)
     VALUES ($1, $2, 'active', $3, $4, 0)
     ON CONFLICT (user_id) DO UPDATE SET updated_at = NOW()
     RETURNING *`,
    [userId, starter.id, starter.maxActivePages, starter.aiGenLimit],
  );

  return created.rows[0];
}

export async function getClientUsage(userId: string) {
  const sub = await ensureSubscription(userId);
  const activeCountRes = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM landing_pages WHERE user_id = $1 AND status = 'active'`,
    [userId],
  );

  return {
    plan: sub.plan,
    activePagesUsed: Number(activeCountRes.rows[0]?.count ?? 0),
    maxActivePages: sub.max_active_pages,
    aiGenUsed: sub.ai_gen_used,
    aiGenLimit: sub.ai_gen_limit,
    renewsAt: new Date(sub.expires_at).toISOString(),
    aiCycleResetAt: new Date(sub.ai_cycle_reset_at).toISOString(),
  };
}
