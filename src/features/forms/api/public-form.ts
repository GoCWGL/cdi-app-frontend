// Server-only: the public side of forms (no sign-in). Talks to the CRM Server's
// /public/forms routes directly, keeping answers' keys exactly as typed
// (lib/api/client would rewrite camelCase keys to snake_case).
import { requireApiBaseUrl } from "@/config/env";
import { forwardedHeaders } from "@/lib/auth/backend-auth";
import { isSafeId } from "@/lib/auth/session";
import { snakeToCamel } from "@/utils/mappers/case";
import type { PublicForm } from "../types";

const url = (path: string) => new URL(path.replace(/^\//, ""), requireApiBaseUrl().replace(/\/?$/, "/"));

type Envelope<T> = { data: T | null; error: { code: string; message: string; field_errors?: Record<string, string[]> } | null };

/** A Live form for its hosted page, counting a view. Null when it isn't open (missing, draft or paused). */
export async function getPublicForm(formId: string, { countView }: { countView: boolean }): Promise<PublicForm | null> {
  if (!isSafeId(formId)) return null;
  const target = url(`/public/forms/${encodeURIComponent(formId)}`);
  if (countView) target.searchParams.set("view", "true");
  const response = await fetch(target, { headers: { Accept: "application/json" }, cache: "no-store" }).catch(() => null);
  if (!response?.ok) return null;
  const payload = (await response.json().catch(() => null)) as Envelope<unknown> | null;
  return payload?.data ? snakeToCamel<PublicForm>(payload.data) : null;
}

export type SubmitOutcome =
  | { ok: true; successMessage: string; redirectUrl: string }
  | { ok: false; status: number; message: string; fieldErrors: Record<string, string[]>; retryAfter?: string };

/** Sends one submission on to the CRM Server, which saves it as a contact. */
export async function submitPublicForm(
  formId: string,
  values: Record<string, string | string[]>,
  trap: string,
  source: Headers,
): Promise<SubmitOutcome> {
  if (!isSafeId(formId)) return { ok: false, status: 404, message: "This form isn’t accepting responses.", fieldErrors: {} };
  let response: Response;
  try {
    response = await fetch(url(`/public/forms/${encodeURIComponent(formId)}/submissions`), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", ...forwardedHeaders(source) },
      body: JSON.stringify({ values, trap }),
      cache: "no-store",
    });
  } catch {
    return { ok: false, status: 503, message: "We couldn’t send that. Please try again.", fieldErrors: {} };
  }
  const payload = (await response.json().catch(() => null)) as Envelope<{ success_message: string; redirect_url: string }> | null;
  if (response.ok && payload?.data) {
    return { ok: true, successMessage: payload.data.success_message, redirectUrl: payload.data.redirect_url };
  }
  const status = response.status || 503;
  return {
    ok: false,
    status,
    message:
      status >= 500 || !payload?.error?.message
        ? "We couldn’t send that. Please try again."
        : status === 422 && payload.error.code !== "validation_error"
          ? "Check your answers and try again."
          : payload.error.message,
    fieldErrors: payload?.error?.field_errors ?? {},
    retryAfter: response.headers.get("retry-after") ?? undefined,
  };
}
