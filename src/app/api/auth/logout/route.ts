import { NextResponse, type NextRequest } from "next/server";
import { isSameOriginJson } from "@/lib/auth/same-origin";
import { backendLogout, clearedAuthCookies, REFRESH_COOKIE } from "@/lib/auth/backend-auth";

// POST /api/auth/logout — revokes the session on the CRM Server, then clears the cookies.
export async function POST(request: NextRequest) {
  if (!isSameOriginJson(request)) {
    return NextResponse.json({ data: null, error: { code: "forbidden", message: "This request isn’t allowed." } }, { status: 403 });
  }
  await backendLogout(request.cookies.get(REFRESH_COOKIE)?.value).catch(() => undefined);
  const response = NextResponse.json({ data: { ok: true }, error: null });
  for (const c of clearedAuthCookies()) response.cookies.set(c.name, c.value, c.options);
  return response;
}
