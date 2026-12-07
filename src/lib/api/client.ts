import { requireApiBaseUrl } from "@/config/env";
import type { ApiEnvelope } from "@/types/api";
import { ApiError } from "@/utils/errors";
import { camelToSnake, snakeToCamel } from "@/utils/mappers/case";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type RequestOptions = {
  method?: Method;
  body?: unknown;
  /** Multipart body (file uploads); sent as is, instead of `body`. */
  form?: FormData;
  query?: Record<string, string | number | boolean | undefined>;
  /** Access token, attached server-side only (read from the httpOnly cookie). */
  accessToken?: string;
  signal?: AbortSignal;
};

/**
 * The only place the web app talks to the CRM Server. It sets the base URL,
 * attaches auth, maps snake_case <-> camelCase and unwraps the envelope,
 * throwing a typed ApiError on failure.
 *
 * Token refresh happens in proxy.ts before a page or action runs, so a 401
 * here means the session is really over; lib/api/server.ts handles that.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, form, query, accessToken, signal } = options;

  const url = new URL(path.replace(/^\//, ""), requireApiBaseUrl().replace(/\/?$/, "/"));
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }

  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined && !form) headers["Content-Type"] = "application/json";
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: form ?? (body === undefined ? undefined : JSON.stringify(camelToSnake(body))),
      signal,
      cache: "no-store",
    });
  } catch {
    throw new ApiError({ status: 0, code: "network_error", message: "Network request failed" });
  }

  const payload = (await response.json().catch(() => null)) as ApiEnvelope<unknown> | null;

  if (!response.ok || !payload || payload.error) {
    // field_errors keys are API field names: map them to the app's camelCase too.
    const error = snakeToCamel<ApiEnvelope<unknown>["error"]>(payload?.error ?? null);
    throw new ApiError({
      status: response.status,
      code: error?.code ?? "unknown_error",
      message: error?.message ?? response.statusText,
      fieldErrors: error?.fieldErrors,
    });
  }

  return snakeToCamel<T>(payload.data);
}
