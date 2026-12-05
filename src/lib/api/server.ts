// Server-only: imports next/headers, so it cannot be bundled into a Client Component.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { routes } from "@/config/routes";
import { ACCESS_COOKIE } from "@/lib/auth/backend-auth";
import { isApiError } from "@/utils/errors";
import { apiRequest, type RequestOptions } from "./client";

/**
 * Calls the CRM Server as the signed-in user (Server Components and server
 * actions only). The access token comes from its httpOnly cookie; proxy.ts has
 * already refreshed it. When the CRM Server rejects the session (revoked,
 * expired, user deactivated), the browser goes to sign-in with the cookies cleared.
 */
export async function serverApi<T>(path: string, options: Omit<RequestOptions, "accessToken"> = {}): Promise<T> {
  const accessToken = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!accessToken) redirect(routes.api.signout);
  try {
    return await apiRequest<T>(path, { ...options, accessToken });
  } catch (error) {
    if (isApiError(error) && error.isUnauthorized) redirect(routes.api.signout);
    throw error;
  }
}

/** GETs deduplicated within one render, so several components can ask for the same data. */
export const serverGet = cache(<T>(path: string): Promise<T> => serverApi<T>(path));

/** Like serverGet, but a 404 (missing, or another client's) comes back as null. */
export async function serverGetOrNull<T>(path: string): Promise<T | null> {
  try {
    return await serverGet<T>(path);
  } catch (error) {
    if (isApiError(error) && error.isNotFound) return null;
    throw error;
  }
}

/**
 * For data a page can show without: null when the signed-in admin hasn't been
 * assigned that area (403) or it doesn't exist (404).
 */
export async function serverGetIfAllowed<T>(path: string): Promise<T | null> {
  try {
    return await serverGet<T>(path);
  } catch (error) {
    if (isApiError(error) && (error.isForbidden || error.isNotFound)) return null;
    throw error;
  }
}

export type ActionResult = { ok: true } | { ok: false; error: string };

/**
 * Runs a server action's API call and turns a failure the user can fix into
 * `{ ok: false, error }` with the CRM Server's message. Redirects and
 * unexpected errors are rethrown.
 */
export async function runAction<T>(call: () => Promise<T>): Promise<{ ok: true; value: T } | { ok: false; error: string }> {
  try {
    return { ok: true, value: await call() };
  } catch (error) {
    if (!isApiError(error)) throw error;
    if (error.isForbidden) return { ok: false, error: "You don’t have permission to do that." };
    if (error.isNotFound) return { ok: false, error: "That item no longer exists." };
    if (error.status === 0 || error.isServerError) return { ok: false, error: "The server couldn’t complete that. Please try again." };
    const [field, messages] = Object.entries(error.fieldErrors)[0] ?? [];
    if (field && messages?.[0]) {
      const name = field.split(".").at(-1)!.replace(/([A-Z])/g, " $1").toLowerCase();
      return { ok: false, error: `Check the ${name}: ${messages[0]}` };
    }
    return { ok: false, error: error.message };
  }
}
