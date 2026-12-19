import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import { ensureSubscription } from "../subscriptions/subscriptions.service";
import { trackPurchaseCapi } from "../integrations/integrations.service";
import { createNotification } from "../notifications/notifications.service";
import {
  normalizeBdPhone,
  type BlockEntityInput,
  type CaptureIncompleteOrderInput,
  type CreatePublicOrderInput,
  type UnblockEntityInput,
  type UpdateOrderStatusInput,
} from "./orders.validation";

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
  status: "incomplete" | "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "returned";
  courier_provider: string | null;
  consignment_id: string | null;
  tracking_code: string | null;
  courier_status: string | null;
  courier_synced_at: Date | null;
  created_at: Date;
}

interface DbActivePageRow {
  id: number;
  user_id: string;
  slug: string;
  product_name: string;
  language: "bn" | "en";
  offer_price: string;
  delivery_inside_dhaka: string;
  delivery_outside_dhaka: string;
}

function mapOrderRow(row: DbOrderRow) {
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

async function generateOrderCode(): Promise<string> {
  const res = await pool.query<{ next_num: string }>(
    `SELECT COALESCE(MAX(id), 0) + 10001 AS next_num FROM orders`,
  );
  const rand = Math.floor(Math.random() * 90 + 10);
  return `PF-${res.rows[0]?.next_num ?? 10001}${rand}`;
}

async function getActivePageForOrder(slug: string): Promise<DbActivePageRow> {
  const res = await pool.query<DbActivePageRow>(
    `SELECT id, user_id, slug, product_name, language, offer_price, delivery_inside_dhaka, delivery_outside_dhaka
     FROM landing_pages
     WHERE slug = $1 AND status = 'active'
     LIMIT 1`,
    [slug],
  );
  if (!res.rowCount || !res.rows[0]) {
    throw new AppError(404, "This landing page is not currently accepting orders.");
  }
  return res.rows[0];
}

async function findActiveUndeliveredOrder(
  userId: string,
  phone: string,
): Promise<{ order_code: string; status: string } | null> {
  const res = await pool.query<{ order_code: string; status: string }>(
    `SELECT order_code, status
     FROM orders
     WHERE user_id = $1
       AND customer_phone = $2
       AND status IN ('pending', 'confirmed', 'shipped')
     ORDER BY created_at DESC
     LIMIT 1`,
    [userId, phone],
  );
  return res.rows[0] ?? null;
}

async function isBlocked(userId: string, phone: string, ip: string | null): Promise<boolean> {
  const res = await pool.query(
    `SELECT 1 FROM blocked_entities
     WHERE user_id = $1 AND ((type = 'phone' AND value = $2) OR ($3::text IS NOT NULL AND type = 'ip' AND value = $3))
     LIMIT 1`,
    [userId, phone, ip],
  );
  return Boolean(res.rowCount);
}

export async function captureIncompleteOrder(
  input: CaptureIncompleteOrderInput,
  meta: { ip: string | null; userAgent: string | null },
) {
  const page = await getActivePageForOrder(input.pageSlug);

  if (await isBlocked(page.user_id, input.customerPhone, meta.ip)) {
    return { captured: false };
  }

  // Don't create duplicate incomplete leads if this customer already has an undelivered order
  if (await findActiveUndeliveredOrder(page.user_id, input.customerPhone)) {
    return { captured: false };
  }

  const unitPrice = Number(page.offer_price);
  const deliveryFee =
    input.deliveryZone === "inside_dhaka"
      ? Number(page.delivery_inside_dhaka)
      : Number(page.delivery_outside_dhaka);
  const total = unitPrice * input.quantity + deliveryFee;

  // Update an existing incomplete lead for the same page + phone within 24h instead of duplicating
  const existing = await pool.query<{ id: number }>(
    `SELECT id FROM orders
     WHERE page_id = $1 AND customer_phone = $2 AND status = 'incomplete'
       AND created_at > NOW() - INTERVAL '24 hours'
     ORDER BY created_at DESC LIMIT 1`,
    [page.id, input.customerPhone],
  );

  if (existing.rowCount && existing.rows[0]) {
    await pool.query(
      `UPDATE orders
       SET customer_name = COALESCE(NULLIF($1, ''), customer_name),
           customer_address = COALESCE(NULLIF($2, ''), customer_address),
           delivery_zone = $3,
           quantity = $4,
           delivery_fee = $5,
           total_amount = $6,
           updated_at = NOW()
       WHERE id = $7`,
      [
        input.customerName,
        input.customerAddress,
        input.deliveryZone,
        input.quantity,
        deliveryFee,
        total,
        existing.rows[0].id,
      ],
    );
    return { captured: true };
  }

  const orderCode = await generateOrderCode();
  await pool.query(
    `INSERT INTO orders (
       order_code, page_id, user_id, customer_name, customer_phone, customer_address,
       delivery_zone, quantity, unit_price, delivery_fee, total_amount,
       status, ip_address, user_agent
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'incomplete', $12, $13)`,
    [
      orderCode,
      page.id,
      page.user_id,
      input.customerName || "Incomplete Lead",
      input.customerPhone,
      input.customerAddress || "",
      input.deliveryZone,
      input.quantity,
      unitPrice,
      deliveryFee,
      total,
      meta.ip,
      meta.userAgent,
    ],
  );

  void createNotification({
    userId: page.user_id,
    type: "incomplete_lead",
    title: `Incomplete Lead · ${input.customerPhone}`,
    message: `${input.customerName || "A visitor"} started ordering ${page.product_name} (৳${Math.round(total).toLocaleString("en-US")}).`,
    href: "/dashboard/incomplete-orders",
  });

  return { captured: true };
}

export async function createPublicOrder(
  input: CreatePublicOrderInput,
  meta: { ip: string | null; userAgent: string | null },
) {
  const page = await getActivePageForOrder(input.pageSlug);

  if (await isBlocked(page.user_id, input.customerPhone, meta.ip)) {
    throw new AppError(403, "Unable to place order with this number. Please contact the seller directly.");
  }

  const activeOrder = await findActiveUndeliveredOrder(page.user_id, input.customerPhone);
  if (activeOrder) {
    const message =
      page.language === "bn"
        ? `এই নম্বর থেকে আপনার একটি অর্ডার (${activeOrder.order_code}) ইতিমধ্যে প্রক্রিয়াধীন আছে। সেটি ডেলিভারি হওয়ার আগে নতুন অর্ডার করা যাবে না।`
        : `You already have an active order (${activeOrder.order_code}) with this phone number. You can place a new order once it is delivered.`;
    throw new AppError(409, message);
  }

  const unitPrice = Number(page.offer_price);
  const deliveryFee =
    input.deliveryZone === "inside_dhaka"
      ? Number(page.delivery_inside_dhaka)
      : Number(page.delivery_outside_dhaka);
  const total = unitPrice * input.quantity + deliveryFee;

  // Upgrade an existing incomplete lead for the same page + phone into a real pending order
  const existingIncomplete = await pool.query<{ id: number; order_code: string }>(
    `SELECT id, order_code FROM orders
     WHERE page_id = $1 AND customer_phone = $2 AND status = 'incomplete'
       AND created_at > NOW() - INTERVAL '24 hours'
     ORDER BY created_at DESC LIMIT 1`,
    [page.id, input.customerPhone],
  );

  let orderCode: string;

  if (existingIncomplete.rowCount && existingIncomplete.rows[0]) {
    orderCode = existingIncomplete.rows[0].order_code;
    await pool.query(
      `UPDATE orders
       SET customer_name = $1,
           customer_address = $2,
           delivery_zone = $3,
           quantity = $4,
           unit_price = $5,
           delivery_fee = $6,
           total_amount = $7,
           status = 'pending',
           ip_address = $8,
           user_agent = $9,
           updated_at = NOW()
       WHERE id = $10`,
      [
        input.customerName,
        input.customerAddress,
        input.deliveryZone,
        input.quantity,
        unitPrice,
        deliveryFee,
        total,
        meta.ip,
        meta.userAgent,
        existingIncomplete.rows[0].id,
      ],
    );
  } else {
    orderCode = await generateOrderCode();
    await pool.query(
      `INSERT INTO orders (
         order_code, page_id, user_id, customer_name, customer_phone, customer_address,
         delivery_zone, quantity, unit_price, delivery_fee, total_amount,
         status, ip_address, user_agent
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'pending', $12, $13)`,
      [
        orderCode,
        page.id,
        page.user_id,
        input.customerName,
        input.customerPhone,
        input.customerAddress,
        input.deliveryZone,
        input.quantity,
        unitPrice,
        deliveryFee,
        total,
        meta.ip,
        meta.userAgent,
      ],
    );
  }

  // Decrement stock safely
  await pool.query(
    `UPDATE landing_pages SET stock = GREATEST(0, stock - $1), updated_at = NOW() WHERE id = $2`,
    [input.quantity, page.id],
  );

  // Fire server-side Meta CAPI Purchase event (non-blocking)
  void trackPurchaseCapi(
    page.user_id,
    {
      eventId: input.eventId,
      sourceUrl: input.sourceUrl,
      fbp: input.fbp,
      fbc: input.fbc,
      orderId: orderCode,
      pageSlug: page.slug,
      productName: page.product_name,
      total,
      quantity: input.quantity,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
    },
    meta,
  ).catch((err) => {
    console.warn("Meta CAPI Purchase warning:", err instanceof Error ? err.message : err);
  });

  // Notify seller of new COD order (non-blocking)
  void createNotification({
    userId: page.user_id,
    type: "new_order",
    title: `New COD Order · ${orderCode}`,
    message: `${input.customerName} (${input.customerPhone}) ordered ${page.product_name} × ${input.quantity} — ৳${Math.round(total).toLocaleString("en-US")}.`,
    href: "/dashboard/orders",
  });

  return { orderId: orderCode, total };
}

export async function listClientOrders(
  userId: string,
  filters: { status?: string; search?: string } = {},
) {
  const params: unknown[] = [userId];
  const conditions = [`o.user_id = $1`];

  if (filters.status && filters.status !== "all") {
    params.push(filters.status);
    conditions.push(`o.status = $${params.length}`);
  } else {
    // Keep main orders list clean — incomplete leads have their own dedicated page
    conditions.push(`o.status <> 'incomplete'`);
  }

  if (filters.search && filters.search.trim()) {
    params.push(`%${filters.search.trim()}%`);
    const idx = params.length;
    conditions.push(
      `(o.order_code ILIKE $${idx} OR o.customer_name ILIKE $${idx} OR o.customer_phone ILIKE $${idx} OR lp.product_name ILIKE $${idx})`,
    );
  }

  const res = await pool.query<DbOrderRow>(
    `SELECT o.*, lp.slug AS page_slug, lp.product_name
     FROM orders o
     INNER JOIN landing_pages lp ON lp.id = o.page_id
     WHERE ${conditions.join(" AND ")}
     ORDER BY o.created_at DESC
     LIMIT 200`,
    params,
  );

  return res.rows.map(mapOrderRow);
}

export async function listIncompleteOrders(userId: string, search?: string) {
  const params: unknown[] = [userId];
  const conditions = [`o.user_id = $1`, `o.status = 'incomplete'`];

  if (search && search.trim()) {
    params.push(`%${search.trim()}%`);
    const idx = params.length;
    conditions.push(
      `(o.order_code ILIKE $${idx} OR o.customer_name ILIKE $${idx} OR o.customer_phone ILIKE $${idx} OR lp.product_name ILIKE $${idx})`,
    );
  }

  const res = await pool.query<DbOrderRow>(
    `SELECT o.*, lp.slug AS page_slug, lp.product_name
     FROM orders o
     INNER JOIN landing_pages lp ON lp.id = o.page_id
     WHERE ${conditions.join(" AND ")}
     ORDER BY o.updated_at DESC
     LIMIT 200`,
    params,
  );

  return res.rows.map(mapOrderRow);
}

export async function deleteIncompleteOrder(userId: string, orderIdOrCode: string) {
  const res = await pool.query(
    `DELETE FROM orders
     WHERE user_id = $1 AND status = 'incomplete' AND (order_code = $2 OR id::text = $2)`,
    [userId, orderIdOrCode],
  );
  if (!res.rowCount) {
    throw new AppError(404, "Incomplete order not found");
  }
  return { deleted: true };
}

export async function updateOrderStatus(
  userId: string,
  orderIdOrCode: string,
  input: UpdateOrderStatusInput,
) {
  const res = await pool.query<DbOrderRow>(
    `UPDATE orders o
     SET status = $1, updated_at = NOW()
     FROM landing_pages lp
     WHERE o.page_id = lp.id
       AND o.user_id = $2
       AND (o.order_code = $3 OR o.id::text = $3)
     RETURNING o.*, lp.slug AS page_slug, lp.product_name`,
    [input.status, userId, orderIdOrCode],
  );

  if (!res.rowCount || !res.rows[0]) {
    throw new AppError(404, "Order not found");
  }

  return mapOrderRow(res.rows[0]);
}

export async function blockEntity(userId: string, input: BlockEntityInput) {
  const cleanValue = input.type === "phone" ? normalizeBdPhone(input.value) : input.value.trim();

  await pool.query(
    `INSERT INTO blocked_entities (user_id, type, value, reason)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, type, value) DO UPDATE SET reason = EXCLUDED.reason`,
    [userId, input.type, cleanValue, input.reason],
  );

  return { blocked: true, type: input.type, value: cleanValue };
}

export async function unblockEntity(userId: string, input: UnblockEntityInput) {
  const cleanValue = input.type === "phone" ? normalizeBdPhone(input.value) : input.value.trim();

  const res = await pool.query(
    `DELETE FROM blocked_entities
     WHERE user_id = $1 AND type = $2 AND value = $3`,
    [userId, input.type, cleanValue],
  );

  return { unblocked: Boolean(res.rowCount), type: input.type, value: cleanValue };
}

export async function listBlockedEntities(userId: string) {
  const res = await pool.query<{
    id: number;
    type: "phone" | "ip";
    value: string;
    reason: string | null;
    created_at: Date;
  }>(
    `SELECT id, type, value, reason, created_at
     FROM blocked_entities
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId],
  );

  return res.rows.map((row) => ({
    id: row.id,
    type: row.type,
    value: row.value,
    reason: row.reason ?? "",
    createdAt: new Date(row.created_at).toISOString(),
  }));
}

export async function getClientDashboardStats(userId: string) {
  const [sub, countsRes, dailyRes, recentRes] = await Promise.all([
    ensureSubscription(userId),
    pool.query<{
      todays_orders: string;
      incomplete_leads: string;
      confirmed_7d: string;
    }>(
      `SELECT
         COUNT(*) FILTER (WHERE status <> 'incomplete' AND created_at >= CURRENT_DATE)::text AS todays_orders,
         COUNT(*) FILTER (WHERE status = 'incomplete')::text AS incomplete_leads,
         COUNT(*) FILTER (WHERE status IN ('confirmed', 'shipped', 'delivered') AND created_at >= CURRENT_DATE - INTERVAL '6 days')::text AS confirmed_7d
       FROM orders
       WHERE user_id = $1`,
      [userId],
    ),
    pool.query<{ day: string; date: string; orders: string; confirmed: string }>(
      `WITH days AS (
         SELECT generate_series(CURRENT_DATE - INTERVAL '6 days', CURRENT_DATE, INTERVAL '1 day')::date AS d
       )
       SELECT
         TO_CHAR(days.d, 'Dy') AS day,
         TO_CHAR(days.d, 'DD Mon') AS date,
         COUNT(o.id) FILTER (WHERE o.status <> 'incomplete')::text AS orders,
         COUNT(o.id) FILTER (WHERE o.status IN ('confirmed', 'shipped', 'delivered'))::text AS confirmed
       FROM days
       LEFT JOIN orders o
         ON o.user_id = $1 AND o.created_at::date = days.d
       GROUP BY days.d
       ORDER BY days.d ASC`,
      [userId],
    ),
    pool.query<DbOrderRow>(
      `SELECT o.*, lp.slug AS page_slug, lp.product_name
       FROM orders o
       INNER JOIN landing_pages lp ON lp.id = o.page_id
       WHERE o.user_id = $1 AND o.status <> 'incomplete'
       ORDER BY o.created_at DESC
       LIMIT 6`,
      [userId],
    ),
  ]);

  const counts = countsRes.rows[0];
  return {
    kpis: {
      todaysOrders: Number(counts?.todays_orders ?? 0),
      incompleteLeads: Number(counts?.incomplete_leads ?? 0),
      confirmedOrders: Number(counts?.confirmed_7d ?? 0),
      aiCreditsLeft: Math.max(0, sub.ai_gen_limit - sub.ai_gen_used),
      aiCreditsTotal: sub.ai_gen_limit,
      plan: sub.plan,
    },
    dailyOrders: dailyRes.rows.map((r) => ({
      day: r.day.trim(),
      date: r.date.trim(),
      orders: Number(r.orders),
      confirmed: Number(r.confirmed),
    })),
    recentOrders: recentRes.rows.map(mapOrderRow),
  };
}
