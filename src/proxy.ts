import { NextResponse, type NextRequest } from "next/server";
import {
  ACCESS_COOKIE,
  authCookies,
  backendRefresh,
  clearedAuthCookies,
  REFRESH_AHEAD_SECONDS,
  REFRESH_COOKIE,
  secondsUntilExpiry,
  type AuthCookie,
} from "@/lib/auth/backend-auth";
import { canOpen } from "@/lib/auth/access";
import { homeFor, SESSION_COOKIE, verifySession, type Session } from "@/lib/auth/session-token";

/**
 * Keeps the CRM Server access token fresh: when it is missing or about to
 * expire, trades the refresh token for a new pair. The new cookies go to the
 * browser on the response and to this request's pages and server actions on
 * the forwarded Cookie header. Null session = the refresh was refused (signed
 * out, revoked or expired).
 */
async function ensureFreshTokens(
  request: NextRequest,
  session: Session,
): Promise<{ session: Session | null; cookies: AuthCookie[] }> {
  const remaining = secondsUntilExpiry(request.cookies.get(ACCESS_COOKIE)?.value);
  if (remaining !== null && remaining > REFRESH_AHEAD_SECONDS) return { session, cookies: [] };

  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!refreshToken) return { session: null, cookies: clearedAuthCookies() };

  const result = await backendRefresh(refreshToken, request.headers).catch(() => null);
  if (result?.ok) return { session, cookies: await authCookies(result.tokens) };
  // The CRM Server said no: the session is over. Anything else (network, 5xx)
  // keeps the current cookies; pages that then get a 401 go to sign-in.
  if (result && (result.status === 401 || result.status === 403)) return { session: null, cookies: clearedAuthCookies() };
  return { session, cookies: [] };
}

function withCookies(response: NextResponse, cookies: AuthCookie[]): NextResponse {
  for (const c of cookies) response.cookies.set(c.name, c.value, c.options);
  return response;
}

/** Lets the request through with the refreshed cookies visible to cookies() in pages and actions. */
function next(request: NextRequest, cookies: AuthCookie[]): NextResponse {
  if (cookies.length === 0) return NextResponse.next();
  for (const c of cookies) request.cookies.set(c.name, c.value);
  const headers = new Headers(request.headers);
  headers.set("cookie", request.cookies.toString());
  return withCookies(NextResponse.next({ request: { headers } }), cookies);
}

// Optimistic route protection (deny by default). Layouts re-check with
// requireSession(), and the CRM Server enforces permissions on every request.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  let session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
  let cookies: AuthCookie[] = [];
  if (session) ({ session, cookies } = await ensureFreshTokens(request, session));

  // "/" and "/login": send signed-in users straight to their portal.
  if (pathname === "/" || pathname === "/login") {
    if (session) return withCookies(NextResponse.redirect(new URL(homeFor(session.role), request.url)), cookies);
    if (pathname === "/") return withCookies(NextResponse.redirect(new URL("/login", request.url)), cookies);
    return next(request, cookies);
  }

  if (!session) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname + search);
    return withCookies(NextResponse.redirect(login), cookies);
  }

  // A platform sending the browser back after connecting a social account:
  // admins and clients both land here; the CRM Server checks who started it.
  if (pathname.startsWith("/oauth/")) return next(request, cookies);

  const area = pathname.startsWith("/admin") ? "admin" : "client";

  if (session.role !== area) {
    return withCookies(NextResponse.redirect(new URL(homeFor(session.role), request.url)), cookies);
  }

  // Admins only open the areas a Super Admin assigned to them.
  if (area === "admin" && !canOpen(session, pathname)) {
    return withCookies(NextResponse.redirect(new URL(homeFor(session.role), request.url)), cookies);
  }

  return next(request, cookies);
}

export const config = {
  matcher: ["/", "/login", "/admin/:path*", "/client/:path*", "/oauth/:path*"],
};
