import type { NextRequest } from "next/server";

/**
 * CSRF guard for the auth route handlers (server actions get Next's own origin
 * check). A POST must come from this app's pages: the browser's Sec-Fetch-Site
 * says same-origin, or its Origin matches the host it was sent to, and the body
 * is JSON (which a cross-site form can't send without a CORS preflight).
 */
export function isSameOriginJson(request: NextRequest): boolean {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return false;
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host")?.split(",")[0].trim() || request.headers.get("host");
  try {
    return !!host && new URL(origin).host === host;
  } catch {
    return false;
  }
}
