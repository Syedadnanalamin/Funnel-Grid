import { AppError } from "../../utils/AppError";

export interface RedxCredentials {
  accessToken: string;
  pickupStoreId?: string;
  sandbox?: boolean;
}

const REDX_PROD_URL = "https://openapi.redx.com.bd/v1.0.0-beta";
const REDX_SANDBOX_URL = "https://sandbox.redx.com.bd/v1.0.0-beta";

function getBaseUrl(sandbox?: boolean): string {
  return sandbox ? REDX_SANDBOX_URL : REDX_PROD_URL;
}

function redxHeaders(token: string): Record<string, string> {
  const clean = token.replace(/^Bearer\s+/i, "").trim();
  return {
    "API-ACCESS-TOKEN": `Bearer ${clean}`,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
}

export function mapRedxStatusToOrderStatus(
  raw: string | null | undefined,
): "shipped" | "delivered" | "cancelled" | "returned" {
  const s = (raw ?? "").toLowerCase().trim();
  if (s.includes("delivered")) return "delivered";
  if (s.includes("cancel")) return "cancelled";
  if (s.includes("return")) return "returned";
  return "shipped";
}

export async function testRedxConnection(creds: RedxCredentials): Promise<{
  ok: boolean;
  stores: Array<{ storeId: string; storeName: string }>;
  message: string;
}> {
  const url = `${getBaseUrl(creds.sandbox)}/pickup/stores`;
  const res = await fetch(url, {
    method: "GET",
    headers: redxHeaders(creds.accessToken),
  });

  const body = (await res.json().catch(() => null)) as {
    pickup_stores?: Array<{ id: number; name: string }>;
    message?: string;
  } | null;

  if (!res.ok) {
    throw new AppError(502, body?.message ?? `RedX authentication failed (${res.status}). Check your JWT Access Token.`);
  }

  const stores = (body?.pickup_stores ?? []).map((s) => ({
    storeId: String(s.id),
    storeName: s.name,
  }));

  return {
    ok: true,
    stores,
    message:
      stores.length > 0
        ? `Connected to RedX! Found ${stores.length} pickup store(s): ${stores.map((s) => `${s.storeName} (#${s.storeId})`).join(", ")}`
        : "Connected to RedX! Create a pickup store in your RedX dashboard to get a Pickup Store ID.",
  };
}

export async function createRedxParcel(
  creds: RedxCredentials,
  payload: {
    invoice: string;
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    deliveryZone: "inside_dhaka" | "outside_dhaka";
    codAmount: number;
    instruction?: string;
  },
): Promise<{ consignmentId: string; trackingCode: string; courierStatus: string }> {
  const url = `${getBaseUrl(creds.sandbox)}/parcel`;

  const bodyPayload: Record<string, unknown> = {
    customer_name: payload.customerName,
    customer_phone: payload.customerPhone,
    delivery_area: payload.deliveryZone === "inside_dhaka" ? "Dhaka" : "Outside Dhaka",
    delivery_area_id: payload.deliveryZone === "inside_dhaka" ? 1 : 2,
    customer_address: payload.customerAddress,
    merchant_invoice_id: payload.invoice,
    cash_collection_amount: Math.round(payload.codAmount),
    parcel_weight: 500, // grams
    instruction: payload.instruction ?? "",
    value: Math.round(payload.codAmount),
  };

  if (creds.pickupStoreId && Number(creds.pickupStoreId) > 0) {
    bodyPayload.pickup_store_id = Number(creds.pickupStoreId);
  }

  const res = await fetch(url, {
    method: "POST",
    headers: redxHeaders(creds.accessToken),
    body: JSON.stringify(bodyPayload),
  });

  const body = (await res.json().catch(() => null)) as {
    tracking_id?: string;
    message?: string;
    validation_errors?: Array<{ message?: string }>;
  } | null;

  if (!res.ok || !body?.tracking_id) {
    const firstErr = body?.validation_errors?.[0]?.message;
    throw new AppError(502, firstErr ?? body?.message ?? `RedX parcel creation failed (${res.status})`);
  }

  return {
    consignmentId: body.tracking_id,
    trackingCode: body.tracking_id,
    courierStatus: "pickup-pending",
  };
}

export async function fetchRedxDeliveryStatus(
  creds: RedxCredentials,
  trackingId: string,
): Promise<string> {
  const url = `${getBaseUrl(creds.sandbox)}/parcel/track/${encodeURIComponent(trackingId)}`;
  const res = await fetch(url, {
    method: "GET",
    headers: redxHeaders(creds.accessToken),
  });

  const body = (await res.json().catch(() => null)) as {
    tracking?: Array<{ message_en?: string; status?: string }>;
    message?: string;
  } | null;

  if (!res.ok || !body?.tracking) {
    throw new AppError(502, body?.message ?? `RedX tracking lookup failed (${res.status})`);
  }

  const latest = body.tracking[body.tracking.length - 1];
  return latest?.status ?? latest?.message_en ?? "in-transit";
}
