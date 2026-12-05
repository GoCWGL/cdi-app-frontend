import { NextResponse, type NextRequest } from "next/server";
import { routes } from "@/config/routes";
import { backendLogout, clearedAuthCookies, REFRESH_COOKIE } from "@/lib/auth/backend-auth";

// GET /api/auth/signout — where pages send the browser when the CRM Server
// rejects the session (revoked, expired or the user was deactivated). Server
// Components can't clear cookies, so this route does, then opens the sign-in
// page. A GET only ever ends the caller's own session, so a cross-site link to
// it can at worst sign someone out.
export async function GET(request: NextRequest) {
  await backendLogout(request.cookies.get(REFRESH_COOKIE)?.value).catch(() => undefined);
  const login = new URL(routes.login, request.url);
  const next = request.nextUrl.searchParams.get("next");
  if (next?.startsWith("/") && !next.startsWith("//")) login.searchParams.set("next", next);
  login.searchParams.set("expired", "1");
  const response = NextResponse.redirect(login);
  for (const c of clearedAuthCookies()) response.cookies.set(c.name, c.value, c.options);
  return response;
}
