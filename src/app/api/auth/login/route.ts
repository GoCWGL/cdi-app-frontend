import { NextResponse, type NextRequest } from "next/server";
import { findUserByCredentials } from "@/lib/auth/mock-users";
import { safeRedirect, SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, signSession } from "@/lib/auth/session-token";

// POST /api/auth/login — verifies credentials and sets the httpOnly session cookie.
// TODO(auth): forward to the CRM Server login endpoint and store its tokens instead.
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { email?: unknown; password?: unknown; next?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json(
      { data: null, error: { code: "validation_error", message: "Enter your email and password." } },
      { status: 422 },
    );
  }

  const user = findUserByCredentials(email, password);
  if (!user) {
    return NextResponse.json(
      { data: null, error: { code: "invalid_credentials", message: "That email and password don’t match an account." } },
      { status: 401 },
    );
  }

  let token: string;
  try {
    token = await signSession({ userId: user.id, role: user.role, name: user.name, clientId: user.clientId });
  } catch {
    // e.g. SESSION_SECRET missing in production: fail closed.
    return NextResponse.json(
      { data: null, error: { code: "server_error", message: "Sign-in is unavailable right now. Please try again later." } },
      { status: 500 },
    );
  }
  const redirectTo = safeRedirect(typeof body?.next === "string" ? body.next : null, user.role);

  const response = NextResponse.json({ data: { redirectTo }, error: null });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return response;
}
