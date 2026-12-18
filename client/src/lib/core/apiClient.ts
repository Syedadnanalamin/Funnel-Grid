import { API_URL } from "@/lib/config";

export interface ApiFieldError {
  field: string;
  message: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  errors?: ApiFieldError[];
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors?: ApiFieldError[],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type QueryParams = Record<string, string | number | boolean | undefined | null>;

export interface ApiRequestOptions<T = unknown> extends Omit<RequestInit, "body"> {
  body?: unknown;
  query?: QueryParams;
  /**
   * Optional fallback returned when a scaffolded endpoint responds with 501
   * or is unreachable during static prerendering. Remove once the backend route is live.
   */
  fallback?: () => T | Promise<T>;
}

function buildUrl(endpoint: string, query?: QueryParams): string {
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
export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions<T> = {},
): Promise<T> {
  const { body, query, headers, fallback, ...init } = options;
  const url = buildUrl(endpoint, query);

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const resolvedHeaders: HeadersInit = {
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

    const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;

    if (!response.ok || !payload?.success) {
      throw new ApiError(
        response.status,
        payload?.message ?? `Request failed (${response.status})`,
        payload?.errors,
      );
    }

    return payload.data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (fallback) return await fallback();
    throw new ApiError(0, error instanceof Error ? error.message : "Network error");
  }
}

export function apiGet<T>(endpoint: string, options?: Omit<ApiRequestOptions<T>, "method" | "body">) {
  return apiRequest<T>(endpoint, { ...options, method: "GET" });
}

export function apiPost<T>(
  endpoint: string,
  body?: unknown,
  options?: Omit<ApiRequestOptions<T>, "method" | "body">,
) {
  return apiRequest<T>(endpoint, { ...options, method: "POST", body });
}

export function apiPatch<T>(
  endpoint: string,
  body?: unknown,
  options?: Omit<ApiRequestOptions<T>, "method" | "body">,
) {
  return apiRequest<T>(endpoint, { ...options, method: "PATCH", body });
}

export function apiPut<T>(
  endpoint: string,
  body?: unknown,
  options?: Omit<ApiRequestOptions<T>, "method" | "body">,
) {
  return apiRequest<T>(endpoint, { ...options, method: "PUT", body });
}

export function apiDelete<T>(endpoint: string, options?: Omit<ApiRequestOptions<T>, "method" | "body">) {
  return apiRequest<T>(endpoint, { ...options, method: "DELETE" });
}
