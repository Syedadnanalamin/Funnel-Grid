import { AppError } from "../../utils/AppError";

export interface PathaoCredentials {
  clientId: string;
  clientSecret: string;
  username: string;
  password: string;
  storeId?: string;
  sandbox?: boolean;
}

const PATHAO_PROD_URL = "https://api-hermes.pathao.com";
const PATHAO_SANDBOX_URL = "https://hermes-api.p-stageenv.xyz";

function getBaseUrl(sandbox?: boolean): string {
  return sandbox ? PATHAO_SANDBOX_URL : PATHAO_PROD_URL;
}

export function mapPathaoStatusToOrderStatus(
  raw: string | null | undefined,
): "shipped" | "delivered" | "cancelled" | "returned" {
  const s = (raw ?? "").toLowerCase().trim();
  if (s.includes("delivered") && !s.includes("partial")) return "delivered";
  if (s === "partial_delivery" || s === "partial_delivered") return "delivered";
  if (s.includes("cancel")) return "cancelled";
  if (s.includes("return")) return "returned";
  return "shipped";
}

export async function issuePathaoToken(creds: PathaoCredentials): Promise<string> {
  const url = `${getBaseUrl(creds.sandbox)}/aladdin/api/v1/issue-token`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      client_id: creds.clientId,
      client_secret: creds.clientSecret,
      username: creds.username,
      password: creds.password,
      grant_type: "password",
    }),
  });

  const data = (await res.json().catch(() => null)) as {
    access_token?: string;
    message?: string;
    error_description?: string;
  } | null;

  if (!res.ok || !data?.access_token) {
    throw new AppError(
      502,
      data?.error_description ?? data?.message ?? `Pathao authentication failed (${res.status}). Check your credentials.`,
    );
  }

  return data.access_token;
}

export async function testPathaoConnection(creds: PathaoCredentials): Promise<{
  ok: boolean;
  stores: Array<{ storeId: string; storeName: string }>;
  message: string;
}> {
  const token = await issuePathaoToken(creds);
  const url = `${getBaseUrl(creds.sandbox)}/aladdin/api/v1/stores`;
  const res = await fetch(url, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
  });

  const body = (await res.json().catch(() => null)) as {
    data?: { data?: Array<{ store_id: number; store_name: string }> };
    message?: string;
  } | null;

  if (!res.ok) {
    throw new AppError(502, body?.message ?? `Pathao stores fetch failed (${res.status})`);
  }

  const stores = (body?.data?.data ?? []).map((s) => ({
    storeId: String(s.store_id),
    storeName: s.store_name,
  }));

  return {
    ok: true,
    stores,
    message:
      stores.length > 0
        ? `Connected to Pathao! Found ${stores.length} store(s): ${stores.map((s) => `${s.storeName} (#${s.storeId})`).join(", ")}`
        : "Connected to Pathao! Create a pickup store in Pathao Merchant Panel to get a Store ID.",
  };
}

export async function createPathaoOrder(
  creds: PathaoCredentials,
  payload: {
    invoice: string;
    recipientName: string;
    recipientPhone: string;
    recipientAddress: string;
    codAmount: number;
    quantity: number;
    description: string;
  },
): Promise<{ consignmentId: string; trackingCode: string; courierStatus: string }> {
  const token = await issuePathaoToken(creds);

  let storeId = creds.storeId ? Number(creds.storeId) : 0;
  if (!storeId) {
    const test = await testPathaoConnection(creds);
    storeId = Number(test.stores[0]?.storeId ?? 0);
  }
  if (!storeId) {
    throw new AppError(400, "Pathao Store ID is required. Click Test Connection in Integrations to fetch your Store ID.");
  }

  const url = `${getBaseUrl(creds.sandbox)}/aladdin/api/v1/orders`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      store_id: storeId,
      merchant_order_id: payload.invoice,
      recipient_name: payload.recipientName,
      recipient_phone: payload.recipientPhone,
      recipient_address: payload.recipientAddress,
      delivery_type: 48, // Normal delivery
      item_type: 2, // Parcel
      item_quantity: payload.quantity,
      item_weight: 0.5,
      amount_to_collect: Math.round(payload.codAmount),
      item_description: payload.description,
    }),
  });

  const body = (await res.json().catch(() => null)) as {
    data?: { consignment_id?: string; order_status?: string };
    message?: string;
    errors?: Record<string, string[]>;
  } | null;

  if (!res.ok || !body?.data?.consignment_id) {
    const firstErr = body?.errors ? Object.values(body.errors).flat()[0] : undefined;
    throw new AppError(502, firstErr ?? body?.message ?? `Pathao order creation failed (${res.status})`);
  }

  return {
    consignmentId: body.data.consignment_id,
    trackingCode: body.data.consignment_id,
    courierStatus: body.data.order_status || "Pending",
  };
}

export async function fetchPathaoOrderStatus(
  creds: PathaoCredentials,
  consignmentId: string,
): Promise<string> {
  const token = await issuePathaoToken(creds);
  const url = `${getBaseUrl(creds.sandbox)}/aladdin/api/v1/orders/${encodeURIComponent(consignmentId)}/info`;
  const res = await fetch(url, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
  });

  const body = (await res.json().catch(() => null)) as {
    data?: { order_status?: string; order_status_slug?: string };
    message?: string;
  } | null;

  if (!res.ok || !body?.data) {
    throw new AppError(502, body?.message ?? `Pathao status lookup failed (${res.status})`);
  }

  return body.data.order_status_slug ?? body.data.order_status ?? "Pending";
}
