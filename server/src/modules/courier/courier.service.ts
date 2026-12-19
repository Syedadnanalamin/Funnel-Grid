import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import { createNotification } from "../notifications/notifications.service";
import {
  createSteadfastOrder,
  fetchSteadfastDeliveryStatus,
  mapSteadfastStatusToOrderStatus,
  testSteadfastConnection,
} from "./steadfast.client";
import {
  createPathaoOrder,
  fetchPathaoOrderStatus,
  mapPathaoStatusToOrderStatus,
  testPathaoConnection,
  type PathaoCredentials,
} from "./pathao.client";
import {
  createRedxParcel,
  fetchRedxDeliveryStatus,
  mapRedxStatusToOrderStatus,
  testRedxConnection,
  type RedxCredentials,
} from "./redx.client";

export type CourierProvider = "steadfast" | "pathao" | "redx";

interface DbCourierConfigRow {
  steadfast_api_key: string;
  steadfast_secret_key: string;
  steadfast_base_url: string;
  courier_auto_send: boolean;
  pathao_config: Partial<PathaoCredentials>;
  redx_config: Partial<RedxCredentials>;
  default_courier: CourierProvider;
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

export async function getAllCourierConfigs(userId: string) {
  const res = await pool.query<DbCourierConfigRow>(
    `SELECT steadfast_api_key, steadfast_secret_key, steadfast_base_url,
            courier_auto_send, pathao_config, redx_config, default_courier
     FROM client_integrations
     WHERE user_id = $1
     LIMIT 1`,
    [userId],
  );

  const row = res.rows[0];
  const pathao = row?.pathao_config ?? {};
  const redx = row?.redx_config ?? {};

  return {
    defaultCourier: (row?.default_courier ?? "steadfast") as CourierProvider,
    autoSendConfirmed: row?.courier_auto_send ?? false,
    steadfast: {
      apiKey: row?.steadfast_api_key ?? "",
      secretKey: row?.steadfast_secret_key ?? "",
      baseUrl: row?.steadfast_base_url || "https://portal.packzy.com/api/v1",
      connected: Boolean(row?.steadfast_api_key && row?.steadfast_secret_key),
    },
    pathao: {
      clientId: pathao.clientId ?? "",
      clientSecret: pathao.clientSecret ?? "",
      username: pathao.username ?? "",
      password: pathao.password ?? "",
      storeId: pathao.storeId ?? "",
      sandbox: Boolean(pathao.sandbox),
      connected: Boolean(pathao.clientId && pathao.clientSecret && pathao.username && pathao.password),
    },
    redx: {
      accessToken: redx.accessToken ?? "",
      pickupStoreId: redx.pickupStoreId ?? "",
      sandbox: Boolean(redx.sandbox),
      connected: Boolean(redx.accessToken),
    },
  };
}

export async function saveCourierConfig(
  userId: string,
  provider: CourierProvider,
  input: {
    credentials?: Record<string, unknown>;
    autoSendConfirmed?: boolean;
    setAsDefault?: boolean;
  },
) {
  const current = await getAllCourierConfigs(userId);
  const creds = input.credentials ?? {};
  const autoSend = input.autoSendConfirmed ?? current.autoSendConfirmed;
  const defaultCourier = input.setAsDefault ? provider : current.defaultCourier;

  if (provider === "steadfast") {
    const apiKey = typeof creds.apiKey === "string" ? creds.apiKey.trim() : current.steadfast.apiKey;
    const secretKey =
      typeof creds.secretKey === "string" && creds.secretKey.trim() !== ""
        ? creds.secretKey.trim()
        : current.steadfast.secretKey;
    const baseUrl =
      typeof creds.baseUrl === "string" && creds.baseUrl.trim()
        ? creds.baseUrl.trim()
        : current.steadfast.baseUrl;

    await pool.query(
      `INSERT INTO client_integrations (
         user_id, steadfast_api_key, steadfast_secret_key, steadfast_base_url, courier_auto_send, default_courier
       )
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (user_id) DO UPDATE SET
         steadfast_api_key = EXCLUDED.steadfast_api_key,
         steadfast_secret_key = EXCLUDED.steadfast_secret_key,
         steadfast_base_url = EXCLUDED.steadfast_base_url,
         courier_auto_send = EXCLUDED.courier_auto_send,
         default_courier = EXCLUDED.default_courier,
         updated_at = NOW()`,
      [userId, apiKey, secretKey, baseUrl, autoSend, defaultCourier],
    );
  } else if (provider === "pathao") {
    const nextPathao: PathaoCredentials = {
      clientId: typeof creds.clientId === "string" ? creds.clientId.trim() : current.pathao.clientId,
      clientSecret:
        typeof creds.clientSecret === "string" && creds.clientSecret.trim() !== ""
          ? creds.clientSecret.trim()
          : current.pathao.clientSecret,
      username: typeof creds.username === "string" ? creds.username.trim() : current.pathao.username,
      password:
        typeof creds.password === "string" && creds.password.trim() !== ""
          ? creds.password.trim()
          : current.pathao.password,
      storeId: typeof creds.storeId === "string" ? creds.storeId.trim() : current.pathao.storeId,
      sandbox: typeof creds.sandbox === "boolean" ? creds.sandbox : current.pathao.sandbox,
    };

    await pool.query(
      `INSERT INTO client_integrations (user_id, pathao_config, courier_auto_send, default_courier)
       VALUES ($1, $2::jsonb, $3, $4)
       ON CONFLICT (user_id) DO UPDATE SET
         pathao_config = EXCLUDED.pathao_config,
         courier_auto_send = EXCLUDED.courier_auto_send,
         default_courier = EXCLUDED.default_courier,
         updated_at = NOW()`,
      [userId, JSON.stringify(nextPathao), autoSend, defaultCourier],
    );
  } else if (provider === "redx") {
    const nextRedx: RedxCredentials = {
      accessToken:
        typeof creds.accessToken === "string" && creds.accessToken.trim() !== ""
          ? creds.accessToken.trim()
          : current.redx.accessToken,
      pickupStoreId:
        typeof creds.pickupStoreId === "string" ? creds.pickupStoreId.trim() : current.redx.pickupStoreId,
      sandbox: typeof creds.sandbox === "boolean" ? creds.sandbox : current.redx.sandbox,
    };

    await pool.query(
      `INSERT INTO client_integrations (user_id, redx_config, courier_auto_send, default_courier)
       VALUES ($1, $2::jsonb, $3, $4)
       ON CONFLICT (user_id) DO UPDATE SET
         redx_config = EXCLUDED.redx_config,
         courier_auto_send = EXCLUDED.courier_auto_send,
         default_courier = EXCLUDED.default_courier,
         updated_at = NOW()`,
      [userId, JSON.stringify(nextRedx), autoSend, defaultCourier],
    );
  } else {
    throw new AppError(400, `Unsupported courier provider: ${provider}`);
  }

  return getAllCourierConfigs(userId);
}

export async function testCourierConnection(userId: string, provider: CourierProvider) {
  const configs = await getAllCourierConfigs(userId);

  if (provider === "steadfast") {
    if (!configs.steadfast.apiKey || !configs.steadfast.secretKey) {
      throw new AppError(400, "Save your Steadfast API Key and Secret Key first.");
    }
    return testSteadfastConnection(configs.steadfast);
  }

  if (provider === "pathao") {
    if (
      !configs.pathao.clientId ||
      !configs.pathao.clientSecret ||
      !configs.pathao.username ||
      !configs.pathao.password
    ) {
      throw new AppError(400, "Save your Pathao Client ID, Client Secret, Email, and Password first.");
    }
    return testPathaoConnection(configs.pathao);
  }

  if (provider === "redx") {
    if (!configs.redx.accessToken) {
      throw new AppError(400, "Save your RedX API Access Token first.");
    }
    return testRedxConnection(configs.redx);
  }

  throw new AppError(400, `Unsupported courier provider: ${provider}`);
}

export async function sendOrderToCourier(
  userId: string,
  orderIdOrCode: string,
  requestedProvider?: CourierProvider,
) {
  const configs = await getAllCourierConfigs(userId);
  const provider: CourierProvider = requestedProvider || configs.defaultCourier || "steadfast";

  const res = await pool.query<DbOrderRow>(
    `SELECT o.*, lp.slug AS page_slug, lp.product_name
     FROM orders o
     INNER JOIN landing_pages lp ON lp.id = o.page_id
     WHERE o.user_id = $1 AND (o.order_code = $2 OR o.id::text = $2)
     LIMIT 1`,
    [userId, orderIdOrCode],
  );

  const order = res.rows[0];
  if (!order) throw new AppError(404, "Order not found");
  if (order.status === "incomplete") {
    throw new AppError(400, "Convert this incomplete lead to a real order before dispatching.");
  }
  if (order.tracking_code) {
    throw new AppError(409, `Order ${order.order_code} is already booked (${order.tracking_code}).`);
  }

  let booking: { consignmentId: string; trackingCode: string; courierStatus: string };

  if (provider === "steadfast") {
    if (!configs.steadfast.connected) {
      throw new AppError(400, "Steadfast is not connected. Add credentials in Integrations → Courier & Delivery.");
    }
    booking = await createSteadfastOrder(configs.steadfast, {
      invoice: order.order_code,
      recipient_name: order.customer_name,
      recipient_phone: order.customer_phone,
      recipient_address: order.customer_address || "Dhaka, Bangladesh",
      cod_amount: Math.round(Number(order.total_amount)),
      note: `${order.product_name} (Qty ${order.quantity})`,
    });
  } else if (provider === "pathao") {
    if (!configs.pathao.connected) {
      throw new AppError(400, "Pathao is not connected. Add credentials in Integrations → Courier & Delivery.");
    }
    booking = await createPathaoOrder(configs.pathao, {
      invoice: order.order_code,
      recipientName: order.customer_name,
      recipientPhone: order.customer_phone,
      recipientAddress: order.customer_address || "Dhaka, Bangladesh",
      codAmount: Number(order.total_amount),
      quantity: order.quantity,
      description: order.product_name,
    });
  } else if (provider === "redx") {
    if (!configs.redx.connected) {
      throw new AppError(400, "RedX is not connected. Add credentials in Integrations → Courier & Delivery.");
    }
    booking = await createRedxParcel(configs.redx, {
      invoice: order.order_code,
      customerName: order.customer_name,
      customerPhone: order.customer_phone,
      customerAddress: order.customer_address || "Dhaka, Bangladesh",
      deliveryZone: order.delivery_zone,
      codAmount: Number(order.total_amount),
      instruction: `${order.product_name} (Qty ${order.quantity})`,
    });
  } else {
    throw new AppError(400, `Unsupported courier provider: ${provider}`);
  }

  const updated = await pool.query<DbOrderRow>(
    `UPDATE orders o
     SET courier_provider = $1,
         consignment_id = $2,
         tracking_code = $3,
         courier_status = $4,
         courier_synced_at = NOW(),
         status = 'shipped',
         updated_at = NOW()
     FROM landing_pages lp
     WHERE o.page_id = lp.id AND o.id = $5
     RETURNING o.*, lp.slug AS page_slug, lp.product_name`,
    [provider, booking.consignmentId, booking.trackingCode, booking.courierStatus, order.id],
  );

  return mapOrder(updated.rows[0]);
}

async function fetchStatusForOrder(
  configs: Awaited<ReturnType<typeof getAllCourierConfigs>>,
  row: { courier_provider: string | null; consignment_id: string | null; tracking_code: string | null },
): Promise<{ rawStatus: string; mappedStatus: "shipped" | "delivered" | "cancelled" | "returned" }> {
  const provider = (row.courier_provider || "steadfast") as CourierProvider;

  if (provider === "pathao") {
    if (!configs.pathao.connected) throw new AppError(400, "Pathao credentials are not configured.");
    const id = row.consignment_id || row.tracking_code;
    if (!id) throw new AppError(400, "Missing Pathao consignment ID.");
    const rawStatus = await fetchPathaoOrderStatus(configs.pathao, id);
    return { rawStatus, mappedStatus: mapPathaoStatusToOrderStatus(rawStatus) };
  }

  if (provider === "redx") {
    if (!configs.redx.connected) throw new AppError(400, "RedX credentials are not configured.");
    const id = row.tracking_code || row.consignment_id;
    if (!id) throw new AppError(400, "Missing RedX tracking ID.");
    const rawStatus = await fetchRedxDeliveryStatus(configs.redx, id);
    return { rawStatus, mappedStatus: mapRedxStatusToOrderStatus(rawStatus) };
  }

  if (!configs.steadfast.connected) throw new AppError(400, "Steadfast credentials are not configured.");
  const rawStatus = await fetchSteadfastDeliveryStatus(configs.steadfast, {
    consignmentId: row.consignment_id,
    trackingCode: row.tracking_code,
  });
  return { rawStatus, mappedStatus: mapSteadfastStatusToOrderStatus(rawStatus) };
}

export async function syncSingleOrderCourier(userId: string, orderIdOrCode: string) {
  const configs = await getAllCourierConfigs(userId);

  const res = await pool.query<DbOrderRow>(
    `SELECT o.*, lp.slug AS page_slug, lp.product_name
     FROM orders o
     INNER JOIN landing_pages lp ON lp.id = o.page_id
     WHERE o.user_id = $1 AND (o.order_code = $2 OR o.id::text = $2)
     LIMIT 1`,
    [userId, orderIdOrCode],
  );

  const order = res.rows[0];
  if (!order) throw new AppError(404, "Order not found");

  const { rawStatus, mappedStatus } = await fetchStatusForOrder(configs, order);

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

  if (
    mappedStatus !== order.status &&
    (mappedStatus === "delivered" || mappedStatus === "cancelled" || mappedStatus === "returned")
  ) {
    const label = mappedStatus.charAt(0).toUpperCase() + mappedStatus.slice(1);
    void createNotification({
      userId,
      type: "courier_status",
      title: `Parcel ${label} · ${order.order_code}`,
      message: `${order.customer_name} (${order.customer_phone}) parcel is now ${label.toLowerCase()} via courier.`,
      href: "/dashboard/orders",
    });
  }

  return mapOrder(updated.rows[0]);
}

export async function syncAllShippedOrders(userId: string) {
  const configs = await getAllCourierConfigs(userId);

  const res = await pool.query<{
    id: number;
    courier_provider: string | null;
    consignment_id: string | null;
    tracking_code: string | null;
    status: string;
  }>(
    `SELECT id, courier_provider, consignment_id, tracking_code, status
     FROM orders
     WHERE user_id = $1
       AND status = 'shipped'
       AND (consignment_id IS NOT NULL OR tracking_code IS NOT NULL)
     LIMIT 50`,
    [userId],
  );

  let synced = 0;
  let updated = 0;

  for (const row of res.rows) {
    try {
      const { rawStatus, mappedStatus } = await fetchStatusForOrder(configs, row);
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

export async function handleCourierWebhook(
  provider: CourierProvider,
  payload: Record<string, unknown>,
) {
  const consignmentId =
    payload.consignment_id
      ? String(payload.consignment_id)
      : payload.tracking_number
        ? String(payload.tracking_number)
        : payload.tracking_id
          ? String(payload.tracking_id)
          : null;

  const invoice =
    typeof payload.invoice === "string"
      ? payload.invoice.trim()
      : typeof payload.merchant_order_id === "string"
        ? payload.merchant_order_id.trim()
        : typeof payload.merchant_invoice_id === "string"
          ? payload.merchant_invoice_id.trim()
          : null;

  const rawStatus =
    typeof payload.status === "string"
      ? payload.status
      : typeof payload.delivery_status === "string"
        ? payload.delivery_status
        : typeof payload.order_status === "string"
          ? payload.order_status
          : typeof payload.event === "string"
            ? payload.event
            : null;

  if (!rawStatus || (!consignmentId && !invoice)) {
    return { updated: false };
  }

  const mappedStatus =
    provider === "pathao"
      ? mapPathaoStatusToOrderStatus(rawStatus)
      : provider === "redx"
        ? mapRedxStatusToOrderStatus(rawStatus)
        : mapSteadfastStatusToOrderStatus(rawStatus);

  const res = await pool.query<{
    user_id: string;
    order_code: string;
    customer_name: string;
    customer_phone: string;
  }>(
    `UPDATE orders
     SET courier_status = $1,
         status = $2,
         courier_synced_at = NOW(),
         updated_at = NOW()
     WHERE ($3::text IS NOT NULL AND (consignment_id = $3 OR tracking_code = $3))
        OR ($4::text IS NOT NULL AND order_code = $4)
     RETURNING user_id, order_code, customer_name, customer_phone`,
    [rawStatus, mappedStatus, consignmentId, invoice],
  );

  const row = res.rows[0];
  if (
    row &&
    (mappedStatus === "delivered" || mappedStatus === "cancelled" || mappedStatus === "returned")
  ) {
    const label = mappedStatus.charAt(0).toUpperCase() + mappedStatus.slice(1);
    void createNotification({
      userId: row.user_id,
      type: "courier_status",
      title: `Parcel ${label} · ${row.order_code}`,
      message: `${row.customer_name} (${row.customer_phone}) updated to ${label.toLowerCase()} via ${provider}.`,
      href: "/dashboard/orders",
    });
  }

  return { updated: Boolean(res.rowCount), provider, status: mappedStatus, courierStatus: rawStatus };
}
