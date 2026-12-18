import { notImplemented } from "../../utils/notImplemented";

// TODO: Return plan, active pages used / max_active_pages, ai_gen_used / ai_gen_limit,
// ai_cycle_reset_at and expires_at for req.authUser.id (see config/plans.ts).
export const getClientUsage = notImplemented("subscriptions.getClientUsage");

// TODO: Admin action — change plan, renew (+30 days), add AI credits or suspend a client.
export const updateSubscription = notImplemented("subscriptions.updateSubscription");
