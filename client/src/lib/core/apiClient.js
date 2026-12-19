import { API_URL } from "@/lib/config";
export class ApiError extends Error {
    status;
    errors;
    constructor(status, message, errors) {
        super(message);
        this.status = status;
        this.errors = errors;
        this.name = "ApiError";
    }
}
function buildUrl(endpoint, query) {
    const normalized = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const url = new URL(`${API_URL}/api/v1${normalized}`);
    if (query) {
        for (const [key, value] of Object.entries(query)) {
            if (value !== undefined && value !== null && value !== "") {
                url.searchParams.set(key, String(value));
            }
        }
    }
    return url.toString();
}
/**
 * Main server-call function used by every file in `src/lib/actions/`.
 * - Sends Better Auth session cookies automatically (`credentials: "include"`).
 * - Parses JSON envelopes `{ success, data, message }` and throws `ApiError` on failures.
 */
export async function apiRequest(endpoint, options = {}) {
    const { body, query, headers, fallback, ...init } = options;
    const url = buildUrl(endpoint, query);
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    const resolvedHeaders = {
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...headers,
    };
    try {
        const response = await fetch(url, {
            ...init,
            credentials: "include",
            headers: resolvedHeaders,
            body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
        });
        if (response.status === 501 && fallback) {
            return await fallback();
        }
        const payload = (await response.json().catch(() => null));
        if (!response.ok || !payload?.success) {
            throw new ApiError(response.status, payload?.message ?? `Request failed (${response.status})`, payload?.errors);
        }
        return payload.data;
    }
    catch (error) {
        if (error instanceof ApiError)
            throw error;
        if (fallback)
            return await fallback();
        throw new ApiError(0, error instanceof Error ? error.message : "Network error");
    }
}
export function apiGet(endpoint, options) {
    return apiRequest(endpoint, { ...options, method: "GET" });
}
export function apiPost(endpoint, body, options) {
    return apiRequest(endpoint, { ...options, method: "POST", body });
}
export function apiPatch(endpoint, body, options) {
    return apiRequest(endpoint, { ...options, method: "PATCH", body });
}
export function apiPut(endpoint, body, options) {
    return apiRequest(endpoint, { ...options, method: "PUT", body });
}
export function apiDelete(endpoint, options) {
    return apiRequest(endpoint, { ...options, method: "DELETE" });
}
