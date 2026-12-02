import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/session-token";

// POST /api/auth/logout — clears the session cookie.
// TODO(auth): call the CRM Server revoke endpoint first.
export async function POST() {
  const response = NextResponse.json({ data: { ok: true }, error: null });
  response.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return response;
}
