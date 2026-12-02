// Signs and verifies the session cookie with HMAC-SHA256 (Web Crypto, so it
// works in proxy.ts and route handlers alike). Server-side only.
//
// TODO(auth): once the CRM Server is live, the cookie will hold the backend's
// access/refresh tokens instead of this self-signed temporary session.

export type Role = "admin" | "client";

export type Session = {
  userId: string;
  role: Role;
  name: string;
  /** The client account a "client" user belongs to. */
  clientId?: string;
  /** Expiry, seconds since epoch. */
  exp: number;
};

export const SESSION_COOKIE = "champion_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8; // 8 hours

const DEV_FALLBACK_SECRET = "dev-only-session-secret-change-me";

function sessionSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim();
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set in production.");
  }
  return DEV_FALLBACK_SECRET;
}

const encoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

async function hmacKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", encoder.encode(sessionSecret()), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

export async function signSession(session: Omit<Session, "exp">): Promise<string> {
  const payload: Session = { ...session, exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS };
  const body = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", await hmacKey(), encoder.encode(body)));
  return `${body}.${toBase64Url(signature)}`;
}

/** Returns the session if the token is authentic and unexpired, else null. */
export async function verifySession(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  try {
    const valid = await crypto.subtle.verify(
      "HMAC",
      await hmacKey(),
      fromBase64Url(signature) as BufferSource,
      encoder.encode(body),
    );
    if (!valid) return null;
    const session = JSON.parse(new TextDecoder().decode(fromBase64Url(body))) as Session;
    if (typeof session.exp !== "number" || session.exp * 1000 < Date.now()) return null;
    if (session.role !== "admin" && session.role !== "client") return null;
    return session;
  } catch {
    return null;
  }
}

export function homeFor(role: Role): string {
  return role === "admin" ? "/admin" : "/client";
}

/** Only allow redirecting back to a same-site path inside the user's own area. */
export function safeRedirect(next: string | null | undefined, role: Role): string {
  const home = homeFor(role);
  if (!next || !next.startsWith("/") || next.startsWith("//")) return home;
  return next === home || next.startsWith(`${home}/`) ? next : home;
}
