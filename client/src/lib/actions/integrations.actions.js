import { apiGet, apiPatch, apiPost } from "@/lib/core/apiClient";

export const getMetaTracking = () =>
  apiGet("/client/integrations/meta-capi");

export const saveMetaTracking = (payload) =>
  apiPatch("/client/integrations/meta-capi", payload);

export const sendMetaTestEvent = () =>
  apiPost("/client/integrations/meta-capi/test", {});

export const trackPublicMetaEvent = (payload) =>
  apiPost("/public/tracking/meta", payload);

export const saveCourierConfig = (provider, credentials, autoSendConfirmed) =>
  apiPatch(
    `/client/integrations/courier/${provider}`,
    { credentials, autoSendConfirmed },
    { fallback: () => ({ saved: true }) },
  );

export const connectCustomDomain = (domain) =>
  apiPost(
    "/client/domains",
    { domain },
    { fallback: () => ({ domain, status: "pending_dns" }) },
  );
