import { apiPatch, apiPost } from "@/lib/core/apiClient";

export interface MetaTrackingPayload {
  pixelId: string;
  capiAccessToken: string;
  testEventCode?: string;
  events: {
    pageView: boolean;
    viewContent: boolean;
    initiateCheckout: boolean;
    purchase: boolean;
  };
  deduplication: boolean;
}

export function saveMetaTracking(payload: MetaTrackingPayload): Promise<{ saved: boolean }> {
  return apiPatch<{ saved: boolean }>("/client/integrations/meta-capi", payload, {
    fallback: () => ({ saved: true }),
  });
}

export function saveCourierConfig(
  provider: string,
  credentials: Record<string, string>,
  autoSendConfirmed: boolean,
): Promise<{ saved: boolean }> {
  return apiPatch<{ saved: boolean }>(`/client/integrations/courier/${provider}`, {
    credentials,
    autoSendConfirmed,
  }, {
    fallback: () => ({ saved: true }),
  });
}

export function connectCustomDomain(domain: string): Promise<{ domain: string; status: "pending_dns" | "verified" }> {
  return apiPost<{ domain: string; status: "pending_dns" | "verified" }>("/client/domains", { domain }, {
    fallback: () => ({ domain, status: "pending_dns" }),
  });
}
