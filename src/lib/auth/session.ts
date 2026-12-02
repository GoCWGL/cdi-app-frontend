import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { routes } from "@/config/routes";
import { homeFor, SESSION_COOKIE, verifySession, type Role, type Session } from "./session-token";

/** The signed-in user for this request, or null. Server Components / route handlers only. */
export const getSession = cache(async (): Promise<Session | null> => {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
});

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
