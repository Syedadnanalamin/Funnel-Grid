import { AppError } from "../../utils/AppError";

export interface SteadfastCredentials {
  apiKey: string;
  secretKey: string;
  baseUrl: string;
}

export interface SteadfastCreateOrderPayload {
  invoice: string;
  recipient_name: string;
  recipient_phone: string;
  recipient_address: string;
  cod_amount: number;
  note?: string;
}

export interface SteadfastConsignmentResponse {
  status?: number;
  message?: string;
  consignment?: {
    consignment_id: number;
    invoice: string;
    tracking_code: string;
    status: string;
  };
  errors?: Record<string, string[]>;
}

export interface SteadfastStatusResponse {
  status?: number;
  delivery_status?: string;
  message?: string;
}

function cleanBaseUrl(url: string): string {
  return (url || "https://portal.packzy.com/api/v1").replace(/\/+$/, "");
}

function steadfastHeaders(creds: SteadfastCredentials): Record<string, string> {
  return {
    "Api-Key": creds.apiKey,
    "Secret-Key": creds.secretKey,
    "Content-Type": "application/json",
  };
}

/**
 * Maps Steadfast `delivery_status` strings into our internal order status lifecycle.
 */
export function mapSteadfastStatusToOrderStatus(
  deliveryStatus: string | null | undefined,
): "shipped" | "delivered" | "cancelled" | "returned" {
  const s = (deliveryStatus ?? "").toLowerCase().trim();
  if (s === "delivered" || s === "partial_delivered" || s === "delivered_approval_pending") {
    return "delivered";
  }
  if (s === "cancelled" || s === "cancelled_approval_pending") {
    return "cancelled";
  }
  if (s.includes("return")) {
    return "returned";
  }
  return "shipped";
}

export async function createSteadfastOrder(
  creds: SteadfastCredentials,
  payload: SteadfastCreateOrderPayload,
): Promise<{ consignmentId: string; trackingCode: string; courierStatus: string }> {
  const url = `${cleanBaseUrl(creds.baseUrl)}/create_order`;

  const res = await fetch(url, {
    method: "POST",
    headers: steadfastHeaders(creds),
    body: JSON.stringify(payload),
  });

  const data = (await res.json().catch(() => null)) as SteadfastConsignmentResponse | null;

  if (!res.ok || (data?.status && data.status !== 200) || !data?.consignment) {
    const firstError = data?.errors ? Object.values(data.errors).flat()[0] : undefined;
    throw new AppError(
      502,
      firstError ?? data?.message ?? `Steadfast create_order failed (${res.status})`,
    );
  }

  return {
    consignmentId: String(data.consignment.consignment_id),
    trackingCode: data.consignment.tracking_code,
    courierStatus: data.consignment.status || "in_review",
  };
}

export async function fetchSteadfastDeliveryStatus(
  creds: SteadfastCredentials,
  lookup: { consignmentId?: string | null; trackingCode?: string | null },
): Promise<string> {
  const base = cleanBaseUrl(creds.baseUrl);
  const endpoint = lookup.consignmentId
    ? `${base}/status_by_cid/${encodeURIComponent(lookup.consignmentId)}`
    : lookup.trackingCode
      ? `${base}/status_by_trackingcode/${encodeURIComponent(lookup.trackingCode)}`
      : null;

  if (!endpoint) {
    throw new AppError(400, "Order has no consignment ID or tracking code to sync.");
  }

  const res = await fetch(endpoint, {
    method: "GET",
    headers: steadfastHeaders(creds),
  });

  const data = (await res.json().catch(() => null)) as SteadfastStatusResponse | null;

  if (!res.ok || !data?.delivery_status) {
    throw new AppError(502, data?.message ?? `Steadfast status lookup failed (${res.status})`);
  }

  return data.delivery_status;
}

export async function testSteadfastConnection(
  creds: SteadfastCredentials,
): Promise<{ ok: boolean; balance: number; message: string }> {
  const url = `${cleanBaseUrl(creds.baseUrl)}/get_balance`;
  const res = await fetch(url, {
    method: "GET",
    headers: steadfastHeaders(creds),
  });

  const data = (await res.json().catch(() => null)) as {
    status?: number;
    current_balance?: number;
    message?: string;
  } | null;

  if (!res.ok || (data?.status && data.status !== 200)) {
    throw new AppError(502, data?.message ?? `Steadfast auth failed (${res.status}). Check API Key & Secret Key.`);
  }

  const balance = Number(data?.current_balance ?? 0);
  return {
    ok: true,
    balance,
    message: `Connected to Steadfast! Current merchant balance: ৳${balance.toLocaleString("en-US")}`,
  };
}
