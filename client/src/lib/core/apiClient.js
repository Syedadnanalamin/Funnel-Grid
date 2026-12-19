import { API_URL } from "@/lib/config";

// Base URL for every Express API call (e.g. http://localhost:5000/api/v1)
const BASE_URL = `${API_URL}/api/v1`;

/**
 * Custom error thrown whenever the API returns an error (400, 401, 403, 404, 500...)
 * Example in UI: `if (err instanceof ApiError) setError(err.message)`
 */
export class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

/**
 * Turns ("/client/orders", { status: "pending" })
 * into  "http://localhost:5000/api/v1/client/orders?status=pending"
 */
const buildUrl = (endpoint, query) => {
  const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = new URL(`${BASE_URL}${path}`);

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
};

/**
 * Core request function — every helper below (apiGet, apiPost, etc.) calls this.
 *
 * Step 1: Build the full URL (with optional query params)
 * Step 2: Send fetch() with Better Auth session cookie (`credentials: "include"`)
 * Step 3: If route is still a 501 stub and a fallback is provided, return fallback
 * Step 4: Parse JSON and throw ApiError if the server returned an error
 * Step 5: Return only `payload.data` so actions stay clean
 */
export const apiRequest = async (endpoint, options = {}) => {
  const { method = "GET", body, query, headers = {}, fallback, ...rest } = options;
  const url = buildUrl(endpoint, query);

  // Don't set Content-Type for FormData (the browser sets the boundary automatically)
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const requestHeaders = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...headers,
  };

  try {
    const res = await fetch(url, {
      method,
      credentials: "include", // Sends Better Auth login cookie to Express
      headers: requestHeaders,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
      ...rest,
    });

    // If a backend endpoint isn't built yet (501), use mock fallback if provided
    if (res.status === 501 && fallback) {
      return await fallback();
    }

    const payload = await res.json().catch(() => null);

    if (!res.ok || !payload?.success) {
      throw new ApiError(
        res.status,
        payload?.message || `Request failed (${res.status})`,
        payload?.errors,
      );
    }

    return payload.data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (fallback) return await fallback();
    throw new ApiError(0, error?.message || "Cannot connect to server");
  }
};

// ---------------------------------------------------------------------------
// Clean HTTP helpers — use these inside `src/lib/actions/*.actions.js`
// ---------------------------------------------------------------------------

export const apiGet = (url, options) =>
  apiRequest(url, { ...options, method: "GET" });

export const apiPost = (url, data, options) =>
  apiRequest(url, { ...options, method: "POST", body: data });

export const apiPatch = (url, data, options) =>
  apiRequest(url, { ...options, method: "PATCH", body: data });

export const apiPut = (url, data, options) =>
  apiRequest(url, { ...options, method: "PUT", body: data });

export const apiDelete = (url, options) =>
  apiRequest(url, { ...options, method: "DELETE" });
