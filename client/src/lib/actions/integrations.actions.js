import { apiPatch, apiPost } from "@/lib/core/apiClient";
export function saveMetaTracking(payload) {
    return apiPatch("/client/integrations/meta-capi", payload, {
        fallback: () => ({ saved: true }),
    });
}
export function saveCourierConfig(provider, credentials, autoSendConfirmed) {
    return apiPatch(`/client/integrations/courier/${provider}`, {
        credentials,
        autoSendConfirmed,
    }, {
        fallback: () => ({ saved: true }),
    });
}
export function connectCustomDomain(domain) {
    return apiPost("/client/domains", { domain }, {
        fallback: () => ({ domain, status: "pending_dns" }),
    });
}
