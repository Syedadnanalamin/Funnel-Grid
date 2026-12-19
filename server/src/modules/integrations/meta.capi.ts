import crypto from "crypto";
import { AppError } from "../../utils/AppError";

const META_GRAPH_VERSION = "v21.0";

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function normalizePhoneForMeta(phone: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("01")) return `88${digits}`;
  return digits;
}

export interface MetaCapiEventInput {
  pixelId: string;
  accessToken: string;
  testEventCode?: string;
  eventName: "PageView" | "ViewContent" | "InitiateCheckout" | "Purchase";
  eventId?: string;
  eventSourceUrl?: string;
  clientIp?: string | null;
  clientUserAgent?: string | null;
  fbp?: string;
  fbc?: string;
  customerName?: string;
  customerPhone?: string;
  customData?: {
    currency?: string;
    value?: number;
    content_ids?: string[];
    content_name?: string;
    content_type?: string;
    num_items?: number;
    order_id?: string;
  };
}

export interface MetaCapiResponse {
  events_received?: number;
  messages?: string[];
  fbtrace_id?: string;
  error?: { message?: string; code?: number };
}

/**
 * Dispatches a single server-side event to Meta Conversions API (Graph API v21.0).
 * Automatically SHA-256 hashes customer phone/name per Meta's user_data spec.
 */
export async function sendMetaCapiEvent(input: MetaCapiEventInput): Promise<MetaCapiResponse> {
  const userData: Record<string, unknown> = {
    country: [sha256("bd")],
  };

  if (input.clientIp) userData.client_ip_address = input.clientIp;
  if (input.clientUserAgent) userData.client_user_agent = input.clientUserAgent;
  if (input.fbp) userData.fbp = input.fbp;
  if (input.fbc) userData.fbc = input.fbc;

  if (input.customerPhone) {
    const normalized = normalizePhoneForMeta(input.customerPhone);
    if (normalized) userData.ph = [sha256(normalized)];
  }

  if (input.customerName) {
    const parts = input.customerName.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (parts[0]) userData.fn = [sha256(parts[0])];
    if (parts.length > 1) userData.ln = [sha256(parts[parts.length - 1])];
  }

  const eventPayload: Record<string, unknown> = {
    event_name: input.eventName,
    event_time: Math.floor(Date.now() / 1000),
    action_source: "website",
    user_data: userData,
  };

  if (input.eventId) eventPayload.event_id = input.eventId;
  if (input.eventSourceUrl) eventPayload.event_source_url = input.eventSourceUrl;
  if (input.customData && Object.keys(input.customData).length > 0) {
    eventPayload.custom_data = input.customData;
  }

  const body: Record<string, unknown> = {
    data: [eventPayload],
  };

  if (input.testEventCode && input.testEventCode.trim()) {
    body.test_event_code = input.testEventCode.trim();
  }

  const url = `https://graph.facebook.com/${META_GRAPH_VERSION}/${encodeURIComponent(input.pixelId)}/events?access_token=${encodeURIComponent(input.accessToken)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = (await res.json().catch(() => null)) as MetaCapiResponse | null;

  if (!res.ok) {
    throw new AppError(
      502,
      data?.error?.message ?? `Meta Conversions API returned status ${res.status}`,
    );
  }

  return data ?? { events_received: 1 };
}
