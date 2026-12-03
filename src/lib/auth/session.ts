import { cacheLife } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { routes } from "@/config/routes";
import { homeFor, SESSION_COOKIE, verifySession, type Role, type Session } from "./session-token";

/**
 * The signed-in user for this request, or null. Server Components / route handlers only.
 *
 * "use cache: private" keeps the result per user, in the browser only (never in
 * a server cache), so the session-dependent nav can render as part of the
 * route's prefetched shell and page-to-page navigation stays instant. Five
 * minutes is the shortest lifetime that still lands in that shell; server
 * actions call requireSession again, and proxy.ts checks every request.
 */
export async function getSession(): Promise<Session | null> {
  "use cache: private";
  cacheLife({ stale: 300 });
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
}

/**
 * Requires a signed-in user with `role`. Not signed in → /login.
 * Wrong role → their own home. proxy.ts does the same check optimistically;
 * this is the authoritative one on the server (the backend still checks too).
 */
export async function requireSession(role: Role): Promise<Session> {
  const session = await getSession();
  if (!session) redirect(routes.login);
  if (session.role !== role) redirect(homeFor(session.role));
  return session;
}
