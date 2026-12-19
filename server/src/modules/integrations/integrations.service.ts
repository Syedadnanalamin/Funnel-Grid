import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import { sendMetaCapiEvent } from "./meta.capi";
import type { PublicMetaTrackInput, SaveMetaTrackingInput } from "./integrations.validation";

export interface MetaEventsConfig {
  pageView: boolean;
  viewContent: boolean;
  initiateCheckout: boolean;
  purchase: boolean;
}

const DEFAULT_EVENTS: MetaEventsConfig = {
  pageView: true,
  viewContent: true,
  initiateCheckout: true,
  purchase: true,
};

interface DbIntegrationRow {
  meta_pixel_id: string;
  meta_capi_token: string;
  meta_test_code: string;
  meta_events: MetaEventsConfig;
  meta_deduplication: boolean;
}

export async function getMetaTracking(userId: string) {
  const res = await pool.query<DbIntegrationRow>(
    `SELECT meta_pixel_id, meta_capi_token, meta_test_code, meta_events, meta_deduplication
     FROM client_integrations
     WHERE user_id = $1
     LIMIT 1`,
    [userId],
  );

  const row = res.rows[0];
  if (!row) {
    return {
      pixelId: "",
      capiAccessToken: "",
      hasCapiToken: false,
      testEventCode: "",
      events: DEFAULT_EVENTS,
      deduplication: true,
      connected: false,
    };
  }

  return {
    pixelId: row.meta_pixel_id,
    capiAccessToken: row.meta_capi_token,
    hasCapiToken: Boolean(row.meta_capi_token),
    testEventCode: row.meta_test_code,
    events: row.meta_events ?? DEFAULT_EVENTS,
    deduplication: row.meta_deduplication,
    connected: Boolean(row.meta_pixel_id),
  };
}

export async function saveMetaTracking(userId: string, input: SaveMetaTrackingInput) {
  const existing = await pool.query<{ meta_capi_token: string }>(
    `SELECT meta_capi_token FROM client_integrations WHERE user_id = $1 LIMIT 1`,
    [userId],
  );

  const tokenToStore = input.capiAccessToken || existing.rows[0]?.meta_capi_token || "";

  await pool.query(
    `INSERT INTO client_integrations (
       user_id, meta_pixel_id, meta_capi_token, meta_test_code, meta_events, meta_deduplication
     )
     VALUES ($1, $2, $3, $4, $5::jsonb, $6)
     ON CONFLICT (user_id) DO UPDATE SET
       meta_pixel_id = EXCLUDED.meta_pixel_id,
       meta_capi_token = EXCLUDED.meta_capi_token,
       meta_test_code = EXCLUDED.meta_test_code,
       meta_events = EXCLUDED.meta_events,
       meta_deduplication = EXCLUDED.meta_deduplication,
       updated_at = NOW()`,
    [
      userId,
      input.pixelId,
      tokenToStore,
      input.testEventCode,
      JSON.stringify(input.events),
      input.deduplication,
    ],
  );

  return getMetaTracking(userId);
}

export async function sendMetaTestEvent(
  userId: string,
  meta: { ip: string | null; userAgent: string | null },
) {
  const config = await getMetaTracking(userId);

  if (!config.pixelId || !config.capiAccessToken) {
    throw new AppError(
      400,
      "Please save both your Meta Pixel ID and Conversions API Access Token before sending a test event.",
    );
  }

  const eventId = `test_${Date.now()}`;
  const response = await sendMetaCapiEvent({
    pixelId: config.pixelId,
    accessToken: config.capiAccessToken,
    testEventCode: config.testEventCode || undefined,
    eventName: "PageView",
    eventId,
    clientIp: meta.ip,
    clientUserAgent: meta.userAgent,
  });

  return {
    eventId,
    eventsReceived: response.events_received ?? 1,
    fbtraceId: response.fbtrace_id ?? null,
    usedTestCode: Boolean(config.testEventCode),
  };
}

/**
 * Mirrors browser Pixel events (PageView, ViewContent, InitiateCheckout) to Meta CAPI
 * with the same event_id for server+browser deduplication.
 */
export async function trackPublicMetaEvent(
  input: PublicMetaTrackInput,
  meta: { ip: string | null; userAgent: string | null },
) {
  const res = await pool.query<DbIntegrationRow & { offer_price: string; product_name: string }>(
    `SELECT ci.meta_pixel_id, ci.meta_capi_token, ci.meta_test_code, ci.meta_events, ci.meta_deduplication,
            lp.offer_price, lp.product_name
     FROM landing_pages lp
     INNER JOIN client_integrations ci ON ci.user_id = lp.user_id
     WHERE lp.slug = $1 AND lp.status = 'active'
     LIMIT 1`,
    [input.pageSlug],
  );

  const row = res.rows[0];
  if (!row || !row.meta_pixel_id || !row.meta_capi_token) {
    return { sent: false };
  }

  const events = row.meta_events ?? DEFAULT_EVENTS;
  const enabledMap = {
    PageView: events.pageView,
    ViewContent: events.viewContent,
    InitiateCheckout: events.initiateCheckout,
  };

  if (!enabledMap[input.eventName]) {
    return { sent: false };
  }

  const customData =
    input.eventName === "PageView"
      ? undefined
      : {
          currency: "BDT",
          value: input.value ?? Number(row.offer_price),
          content_ids: [input.pageSlug],
          content_name: input.contentName ?? row.product_name,
          content_type: "product",
        };

  await sendMetaCapiEvent({
    pixelId: row.meta_pixel_id,
    accessToken: row.meta_capi_token,
    testEventCode: row.meta_test_code || undefined,
    eventName: input.eventName,
    eventId: row.meta_deduplication ? input.eventId : undefined,
    eventSourceUrl: input.sourceUrl,
    clientIp: meta.ip,
    clientUserAgent: meta.userAgent,
    fbp: input.fbp,
    fbc: input.fbc,
    customData,
  });

  return { sent: true };
}

/**
 * Called automatically when a real COD order is placed (`orders.service.ts`).
 * Runs fire-and-forget so a Meta API blip never blocks a customer's checkout.
 */
export async function trackPurchaseCapi(
  ownerUserId: string,
  payload: {
    eventId?: string;
    sourceUrl?: string;
    fbp?: string;
    fbc?: string;
    orderId: string;
    pageSlug: string;
    productName: string;
    total: number;
    quantity: number;
    customerName: string;
    customerPhone: string;
  },
  meta: { ip: string | null; userAgent: string | null },
) {
  const config = await getMetaTracking(ownerUserId);
  if (!config.pixelId || !config.capiAccessToken || !config.events.purchase) {
    return;
  }

  await sendMetaCapiEvent({
    pixelId: config.pixelId,
    accessToken: config.capiAccessToken,
    testEventCode: config.testEventCode || undefined,
    eventName: "Purchase",
    eventId: config.deduplication ? payload.eventId : undefined,
    eventSourceUrl: payload.sourceUrl,
    clientIp: meta.ip,
    clientUserAgent: meta.userAgent,
    fbp: payload.fbp,
    fbc: payload.fbc,
    customerName: payload.customerName,
    customerPhone: payload.customerPhone,
    customData: {
      currency: "BDT",
      value: payload.total,
      content_ids: [payload.pageSlug],
      content_name: payload.productName,
      content_type: "product",
      num_items: payload.quantity,
      order_id: payload.orderId,
    },
  });
}
