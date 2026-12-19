import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import { normalizeBdPhone } from "../orders/orders.validation";
import { getAllCourierConfigs } from "./courier.service";

export type RiskLevel = "blocked" | "high_risk" | "medium_risk" | "trusted" | "new";

export interface SteadfastFraudResponse {
  status?: number;
  phone?: string;
  score?: number | null;
  level?: string | null;
  total_reports?: number;
  delivery_ratio?: number | null;
  cancellation_ratio?: number | null;
  return_ratio?: number | null;
  volume_band?: string | null;
  volume_range?: string | null;
  delivered_count?: number | null;
  cancelled_count?: number | null;
  fraud_categories?: Record<string, number>;
  message?: string;
}

export interface FraudCheckResult {
  phone: string;
  riskLevel: RiskLevel;
  riskLabel: string;
  isBlocked: boolean;
  deliveryRatio: number | null;
  cancellationRatio: number | null;
  returnRatio: number | null;
  volumeBand: string | null;
  volumeRange: string | null;
  totalReports: number;
  fraudCategories: Array<{ key: string; label: string; count: number }>;
  checkedAt: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  fake_order: "Fake Order",
  no_response: "No Response",
  blocked: "Blocked by Sellers",
  cancelled_after_confirm: "Cancelled After Confirm",
  other: "Other Reports",
};

// 6-hour in-memory cache per phone to keep repeated lookups instant
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const scoreCache = new Map<string, { expiresAt: number; raw: SteadfastFraudResponse }>();

function classifyRisk(
  isBlocked: boolean,
  raw: SteadfastFraudResponse,
): { riskLevel: RiskLevel; riskLabel: string } {
  if (isBlocked) return { riskLevel: "blocked", riskLabel: "Blocked" };

  const deliveryRatio = typeof raw.delivery_ratio === "number" ? Math.round(raw.delivery_ratio) : null;
  const totalReports = Number(raw.total_reports ?? 0);

  if (deliveryRatio === null && totalReports === 0) {
    return { riskLevel: "new", riskLabel: "No History" };
  }

  if ((deliveryRatio !== null && deliveryRatio < 60) || totalReports >= 5) {
    return {
      riskLevel: "high_risk",
      riskLabel: deliveryRatio !== null ? `High Risk (${deliveryRatio}%)` : `High Risk (${totalReports} reports)`,
    };
  }

  if ((deliveryRatio !== null && deliveryRatio < 85) || totalReports >= 1) {
    return {
      riskLevel: "medium_risk",
      riskLabel: deliveryRatio !== null ? `Caution (${deliveryRatio}%)` : `Caution (${totalReports} report)`,
    };
  }

  return {
    riskLevel: "trusted",
    riskLabel: deliveryRatio !== null ? `Trusted (${deliveryRatio}%)` : "Trusted",
  };
}

export async function checkCustomerFraud(userId: string, rawPhone: string): Promise<FraudCheckResult> {
  const phone = normalizeBdPhone(rawPhone);
  if (!/^01[3-9]\d{8}$/.test(phone)) {
    throw new AppError(400, "Please provide a valid 11-digit Bangladesh mobile number.");
  }

  const [configs, blockedRes] = await Promise.all([
    getAllCourierConfigs(userId),
    pool.query(
      `SELECT 1 FROM blocked_entities WHERE user_id = $1 AND type = 'phone' AND value = $2 LIMIT 1`,
      [userId, phone],
    ),
  ]);

  if (!configs.steadfast.connected) {
    throw new AppError(
      400,
      "Connect your Steadfast API Key & Secret Key in Dashboard → Integrations → Courier & Delivery to run free fraud checks.",
    );
  }

  const isBlocked = Boolean(blockedRes.rowCount);

  let raw: SteadfastFraudResponse;
  const cached = scoreCache.get(phone);
  if (cached && cached.expiresAt > Date.now()) {
    raw = cached.raw;
  } else {
    const baseUrl = (configs.steadfast.baseUrl || "https://portal.packzy.com/api/v1").replace(/\/+$/, "");
    const res = await fetch(`${baseUrl}/fraud_check/score/${encodeURIComponent(phone)}`, {
      method: "GET",
      headers: {
        "Api-Key": configs.steadfast.apiKey,
        "Secret-Key": configs.steadfast.secretKey,
        Accept: "application/json",
      },
    });

    const data = (await res.json().catch(() => null)) as SteadfastFraudResponse | null;
    if (!res.ok || !data) {
      throw new AppError(502, data?.message ?? `Steadfast fraud check failed (${res.status})`);
    }

    raw = data;
    scoreCache.set(phone, { expiresAt: Date.now() + CACHE_TTL_MS, raw });
  }

  const fraudCategories = Object.entries(raw.fraud_categories ?? {})
    .filter(([, count]) => Number(count) > 0)
    .map(([key, count]) => ({
      key,
      label: CATEGORY_LABELS[key] ?? key.replace(/_/g, " "),
      count: Number(count),
    }))
    .sort((a, b) => b.count - a.count);

  const { riskLevel, riskLabel } = classifyRisk(isBlocked, raw);

  return {
    phone,
    riskLevel,
    riskLabel,
    isBlocked,
    deliveryRatio: typeof raw.delivery_ratio === "number" ? Math.round(raw.delivery_ratio) : null,
    cancellationRatio: typeof raw.cancellation_ratio === "number" ? Math.round(raw.cancellation_ratio) : null,
    returnRatio: typeof raw.return_ratio === "number" ? Math.round(raw.return_ratio) : null,
    volumeBand: raw.volume_band ?? null,
    volumeRange: raw.volume_range ?? null,
    totalReports: Number(raw.total_reports ?? 0),
    fraudCategories,
    checkedAt: new Date().toISOString(),
  };
}
