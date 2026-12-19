import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import {
  createSteadfastOrder,
  fetchSteadfastDeliveryStatus,
  mapSteadfastStatusToOrderStatus,
  type SteadfastCredentials,
} from "./steadfast.client";

interface DbCourierConfigRow {
  steadfast_api_key: string;
  steadfast_secret_key: string;
  steadfast_base_url: string;
  courier_auto_send: boolean;
}

interface DbOrderRow {
  id: number;
  order_code: string;
  page_id: number;
  page_slug: string;
  product_name: string;
  user_id: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string | null;
  delivery_zone: "inside_dhaka" | "outside_dhaka";
  quantity: number;
  unit_price: string;
  delivery_fee: string;
  total_amount: string;
  status: string;
  courier_provider: string | null;
  consignment_id: string | null;
  tracking_code: string | null;
  courier_status: string | null;
  courier_synced_at: Date | null;
  created_at: Date;
}

function mapOrder(row: DbOrderRow) {
  return {
    id: row.order_code,
    dbId: row.id,
    pageId: String(row.page_id),
    pageSlug: row.page_slug,
    productName: row.product_name,
    customerName: row.customer_name || "Unknown",
    customerPhone: row.customer_phone,
    customerAddress: row.customer_address ?? "",
    deliveryZone: row.delivery_zone,
    quantity: row.quantity,
    unitPrice: Number(row.unit_price),
    deliveryFee: Number(row.delivery_fee),
    total: Number(row.total_amount),
    status: row.status,
    courierProvider: row.courier_provider ?? undefined,
    consignmentId: row.consignment_id ?? undefined,
    trackingCode: row.tracking_code ?? undefined,
    courierStatus: row.courier_status ?? undefined,
    courierSyncedAt: row.courier_synced_at ? new Date(row.courier_synced_at).toISOString() : undefined,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function getSteadfastConfig(userId: string) {
  const res = await pool.query<DbCourierConfigRow>(
    `SELECT steadfast_api_key, steadfast_secret_key, steadfast_base_url, courier_auto_send
     FROM client_integrations
     WHERE user_id = $1
     LIMIT 1`,
    [userId],
  );

  const row = res.rows[0];
  return {
    apiKey: row?.steadfast_api_key ?? "",
    secretKey: row?.steadfast_secret_key ?? "",
    baseUrl: row?.steadfast_base_url || "https://portal.packzy.com/api/v1",
    autoSendConfirmed: row?.courier_auto_send ?? false,
    connected: Boolean(row?.steadfast_api_key && row?.steadfast_secret_key),
  };
}

export async function saveSteadfastConfig(
  userId: string,
  input: { apiKey?: string; secretKey?: string; baseUrl?: string; autoSendConfirmed?: boolean },
) {
  const existing = await getSteadfastConfig(userId);
  const apiKey = input.apiKey !== undefined ? input.apiKey.trim() : existing.apiKey;
  const secretKey = input.secretKey !== undefined && input.secretKey.trim() !== ""
    ? input.secretKey.trim()
    : existing.secretKey;
  const baseUrl = input.baseUrl?.trim() || existing.baseUrl || "https://portal.packzy.com/api/v1";
  const autoSend = input.autoSendConfirmed ?? existing.autoSendConfirmed;

  await pool.query(
    `INSERT INTO client_integrations (
       user_id, steadfast_api_key, steadfast_secret_key, steadfast_base_url, courier_auto_send
     )
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (user_id) DO UPDATE SET
       steadfast_api_key = EXCLUDED.steadfast_api_key,
       steadfast_secret_key = EXCLUDED.steadfast_secret_key,
       steadfast_base_url = EXCLUDED.steadfast_base_url,
       courier_auto_send = EXCLUDED.courier_auto_send,
       updated_at = NOW()`,
    [userId, apiKey, secretKey, baseUrl, autoSend],
  );

  return getSteadfastConfig(userId);
}

async function requireSteadfastCredentials(userId: string): Promise<SteadfastCredentials> {
  const cfg = await getSteadfastConfig(userId);
  if (!cfg.apiKey || !cfg.secretKey) {
    throw new AppError(
      400,
      "Steadfast API credentials are not configured. Add your API Key & Secret Key in Dashboard → Integrations → Courier & Delivery.",
    );
  }
  return { apiKey: cfg.apiKey, secretKey: cfg.secretKey, baseUrl: cfg.baseUrl };
}

export async function sendOrderToCourier(userId: string, orderIdOrCode: string) {
  const creds = await requireSteadfastCredentials(userId);

  const res = await pool.query<DbOrderRow>(
    `SELECT o.*, lp.slug AS page_slug, lp.product_name
     FROM orders o
     INNER JOIN landing_pages lp ON lp.id = o.page_id
     WHERE o.user_id = $1 AND (o.order_code = $2 OR o.id::text = $2)
     LIMIT 1`,
    [userId, orderIdOrCode],
  );

  const order = res.rows[0];
  if (!order) {
    throw new AppError(404, "Order not found");
  }
  if (order.status === "incomplete") {
    throw new AppError(400, "Convert this incomplete lead to a real order before sending to courier.");
  }
  if (order.tracking_code) {
    throw new AppError(409, `Order ${order.order_code} is already booked with tracking ${order.tracking_code}.`);
  }

  const booking = await createSteadfastOrder(creds, {
    invoice: order.order_code,
    recipient_name: order.customer_name,
    recipient_phone: order.customer_phone,
    recipient_address: order.customer_address || "Dhaka, Bangladesh",
    cod_amount: Math.round(Number(order.total_amount)),
    note: `${order.product_name} (Qty ${order.quantity})`,
  });

  const updated = await pool.query<DbOrderRow>(
    `UPDATE orders o
     SET courier_provider = 'steadfast',
         consignment_id = $1,
         tracking_code = $2,
         courier_status = $3,
         courier_synced_at = NOW(),
         status = 'shipped',
         updated_at = NOW()
     FROM landing_pages lp
     WHERE o.page_id = lp.id AND o.id = $4
     RETURNING o.*, lp.slug AS page_slug, lp.product_name`,
    [booking.consignmentId, booking.trackingCode, booking.courierStatus, order.id],
  );

  return mapOrder(updated.rows[0]);
}

export async function syncSingleOrderCourier(userId: string, orderIdOrCode: string) {
  const creds = await requireSteadfastCredentials(userId);

  const res = await pool.query<DbOrderRow>(
    `SELECT o.*, lp.slug AS page_slug, lp.product_name
     FROM orders o
     INNER JOIN landing_pages lp ON lp.id = o.page_id
     WHERE o.user_id = $1 AND (o.order_code = $2 OR o.id::text = $2)
     LIMIT 1`,
    [userId, orderIdOrCode],
  );

  const order = res.rows[0];
  if (!order) {
    throw new AppError(404, "Order not found");
  }

  const rawStatus = await fetchSteadfastDeliveryStatus(creds, {
    consignmentId: order.consignment_id,
    trackingCode: order.tracking_code,
  });
  const mappedStatus = mapSteadfastStatusToOrderStatus(rawStatus);

  const updated = await pool.query<DbOrderRow>(
    `UPDATE orders o
     SET courier_status = $1,
         status = $2,
         courier_synced_at = NOW(),
         updated_at = NOW()
     FROM landing_pages lp
     WHERE o.page_id = lp.id AND o.id = $3
     RETURNING o.*, lp.slug AS page_slug, lp.product_name`,
    [rawStatus, mappedStatus, order.id],
  );

  return mapOrder(updated.rows[0]);
}

export async function syncAllShippedOrders(userId: string) {
  const creds = await requireSteadfastCredentials(userId);

  const res = await pool.query<{ id: number; consignment_id: string | null; tracking_code: string | null; status: string }>(
    `SELECT id, consignment_id, tracking_code, status
     FROM orders
     WHERE user_id = $1
       AND courier_provider = 'steadfast'
       AND status IN ('shipped')
       AND (consignment_id IS NOT NULL OR tracking_code IS NOT NULL)
     LIMIT 50`,
    [userId],
  );

  let synced = 0;
  let updated = 0;

  for (const row of res.rows) {
    try {
      const rawStatus = await fetchSteadfastDeliveryStatus(creds, {
        consignmentId: row.consignment_id,
        trackingCode: row.tracking_code,
      });
      const mappedStatus = mapSteadfastStatusToOrderStatus(rawStatus);
      await pool.query(
        `UPDATE orders
         SET courier_status = $1, status = $2, courier_synced_at = NOW(), updated_at = NOW()
         WHERE id = $3`,
        [rawStatus, mappedStatus, row.id],
      );
      synced += 1;
      if (mappedStatus !== row.status) updated += 1;
    } catch {
      // Continue syncing remaining parcels
    }
  }

  return { synced, updated, totalChecked: res.rows.length };
}

/**
 * Handles real-time Steadfast delivery status webhooks.
 * Steadfast sends `{ consignment_id, invoice, status, tracking_message, ... }`.
 */
export async function handleSteadfastWebhook(payload: Record<string, unknown>) {
  const consignmentId = payload.consignment_id ? String(payload.consignment_id) : null;
  const invoice = typeof payload.invoice === "string" ? payload.invoice.trim() : null;
  const rawStatus =
    typeof payload.status === "string"
      ? payload.status
      : typeof payload.delivery_status === "string"
        ? payload.delivery_status
        : null;

  if (!rawStatus || (!consignmentId && !invoice)) {
    return { updated: false };
  }

  const mappedStatus = mapSteadfastStatusToOrderStatus(rawStatus);

  const res = await pool.query(
    `UPDATE orders
     SET courier_status = $1,
         status = $2,
         courier_synced_at = NOW(),
         updated_at = NOW()
     WHERE ($3::text IS NOT NULL AND consignment_id = $3)
        OR ($4::text IS NOT NULL AND order_code = $4)`,
    [rawStatus, mappedStatus, consignmentId, invoice],
  );

  return { updated: Boolean(res.rowCount), status: mappedStatus, courierStatus: rawStatus };
}
