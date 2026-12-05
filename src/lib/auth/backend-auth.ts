// Server-only: talks to the CRM Server's /auth endpoints and turns its tokens
// into the app's httpOnly cookies. Used by the auth route handlers and proxy.ts.
//
// Three cookies, all httpOnly + SameSite=Lax (+ Secure in production):
//   champion_session  signed claims for routing (role, client, name); see session-token.ts
//   champion_access   the CRM Server's short-lived access JWT (sent as a bearer token)
//   champion_refresh  the CRM Server's rotating refresh token, sent only to /auth/refresh and /auth/logout
// The browser never reads any of them.

import { requireApiBaseUrl } from "@/config/env";
import { signSession, type Role } from "./session-token";

export const ACCESS_COOKIE = "champion_access";
export const REFRESH_COOKIE = "champion_refresh";

/** Refresh this long before the access token expires, so in-flight requests never carry an expired one. */
export const REFRESH_AHEAD_SECONDS = 120;

export type BackendUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  client_id: string | null;
  staff_role: string | null;
  permissions: string[];
  must_change_password: boolean;
};

export type TokenPair = {
  access_token: string;
  access_token_expires_at: string;
  refresh_token: string;
  refresh_token_expires_at: string;
  session_id: string;
  user: BackendUser;
};

export type AuthFailure = { ok: false; status: number; code: string; message: string; retryAfter?: string };
export type AuthResult = { ok: true; tokens: TokenPair } | AuthFailure;

/** Headers that tell the CRM Server who the real browser is (for rate limits and the device list). */
export function forwardedHeaders(source: Headers): Record<string, string> {
  const headers: Record<string, string> = {};
  const ua = source.get("user-agent");
  const forwarded = source.get("x-forwarded-for");
  if (ua) headers["User-Agent"] = ua.slice(0, 300);
  const ip = clientIp(forwarded);
  if (ip) headers["X-Forwarded-For"] = ip;
  return headers;
}

/**
 * The browser's IP from X-Forwarded-For. The left end is whatever the browser
 * sent (spoofable, and it would let anyone dodge the sign-in rate limit), so
 * count from the right: each trusted proxy in front of this app appends one
 * entry. TRUSTED_PROXY_HOPS is how many there are (default 1, e.g. Vercel or
 * one load balancer). The CRM Server also limits sign-ins per email.
 */
function clientIp(forwarded: string | null): string | undefined {
  if (!forwarded) return undefined;
  const hops = Math.max(1, Number.parseInt(process.env.TRUSTED_PROXY_HOPS ?? "1", 10) || 1);
  const entries = forwarded.split(",").map((e) => e.trim()).filter(Boolean);
  const ip = entries[Math.max(0, entries.length - hops)];
  return ip && /^[0-9a-fA-F:.]{2,45}$/.test(ip) ? ip : undefined;
}

async function post(path: string, body: unknown, extraHeaders: Record<string, string> = {}): Promise<AuthResult> {
  let response: Response;
  try {
    response = await fetch(new URL(path, requireApiBaseUrl().replace(/\/?$/, "/")), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", ...extraHeaders },
      body: JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    return { ok: false, status: 0, code: "network_error", message: "Can’t reach the server. Please try again." };
  }
  const payload = (await response.json().catch(() => null)) as
    | { data: TokenPair | null; error: { code: string; message: string } | null }
    | null;
  if (response.ok && payload?.data) return { ok: true, tokens: payload.data };
  return {
    ok: false,
    status: response.status,
    code: payload?.error?.code ?? "unknown_error",
    message: payload?.error?.message ?? "Something went wrong. Please try again.",
    retryAfter: response.headers.get("retry-after") ?? undefined,
  };
}

export function backendLogin(email: string, password: string, from: Headers): Promise<AuthResult> {
  return post("auth/login", { email, password }, forwardedHeaders(from));
}

// Refresh tokens rotate and a reused one revokes the whole session, so two
// requests refreshing the same token at once must share one call. This
// in-process map covers one Next.js server; refreshing ahead of expiry
// (REFRESH_AHEAD_SECONDS) covers the rest, because a request that loses the
// race still has a valid access token.
const inFlight = new Map<string, Promise<AuthResult>>();

export function backendRefresh(refreshToken: string, from: Headers): Promise<AuthResult> {
  const pending = inFlight.get(refreshToken);
  if (pending) return pending;
  const call = post("auth/refresh", { refresh_token: refreshToken }, forwardedHeaders(from));
  inFlight.set(refreshToken, call);
  // Keep the result briefly so requests that arrive just after still share it.
  call.finally(() => setTimeout(() => inFlight.delete(refreshToken), 10_000));
  return call;
}

/** Revokes the session server-side. Best effort: the cookies are cleared either way. */
export async function backendLogout(refreshToken: string | undefined): Promise<void> {
  if (refreshToken) await post("auth/logout", { refresh_token: refreshToken });
}

type CookieOptions = { httpOnly: true; secure: boolean; sameSite: "lax"; path: string; expires: Date };
export type AuthCookie = { name: string; value: string; options: CookieOptions };

const baseOptions = (expires: Date): CookieOptions => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  expires,
});

/** The three cookies for a fresh token pair. The session lasts as long as the refresh token. */
export async function authCookies(tokens: TokenPair): Promise<AuthCookie[]> {
  const refreshExpires = new Date(tokens.refresh_token_expires_at);
  const { user } = tokens;
  const session = await signSession(
    {
      userId: user.id,
      role: user.role,
      name: user.name,
      clientId: user.client_id ?? undefined,
      staffRole: user.staff_role ?? undefined,
      permissions: user.permissions ?? [],
    },
    Math.floor(refreshExpires.getTime() / 1000),
  );
  return [
    { name: "champion_session", value: session, options: baseOptions(refreshExpires) },
    { name: ACCESS_COOKIE, value: tokens.access_token, options: baseOptions(new Date(tokens.access_token_expires_at)) },
    { name: REFRESH_COOKIE, value: tokens.refresh_token, options: baseOptions(refreshExpires) },
  ];
}

export const clearedAuthCookies = (): AuthCookie[] =>
  ["champion_session", ACCESS_COOKIE, REFRESH_COOKIE].map((name) => ({ name, value: "", options: baseOptions(new Date(0)) }));

/** Seconds until a JWT's `exp`, read without verifying it (the CRM Server verifies). Null when unreadable. */
export function secondsUntilExpiry(jwt: string | undefined): number | null {
  const payload = jwt?.split(".")[1];
  if (!payload) return null;
  try {
    const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))) as { exp?: unknown };
    return typeof json.exp === "number" ? json.exp - Math.floor(Date.now() / 1000) : null;
  } catch {
    return null;
  }
}
