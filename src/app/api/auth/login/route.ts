import { NextResponse, type NextRequest } from "next/server";
import { isSameOriginJson } from "@/lib/auth/same-origin";
import { authCookies, backendLogin } from "@/lib/auth/backend-auth";
import { safeRedirect } from "@/lib/auth/session-token";

// POST /api/auth/login — signs in with the CRM Server and keeps its tokens in httpOnly cookies.
export async function POST(request: NextRequest) {
  if (!isSameOriginJson(request)) {
    return NextResponse.json({ data: null, error: { code: "forbidden", message: "This request isn’t allowed." } }, { status: 403 });
  }
  const body = (await request.json().catch(() => null)) as { email?: unknown; password?: unknown; next?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().slice(0, 254) : "";
  const password = typeof body?.password === "string" ? body.password.slice(0, 1024) : "";

  if (!email || !password) {
    return NextResponse.json(
      { data: null, error: { code: "validation_error", message: "Enter your email and password." } },
      { status: 422 },
    );
  }

  let result: Awaited<ReturnType<typeof backendLogin>>;
  try {
    result = await backendLogin(email, password, request.headers);
  } catch {
    // e.g. NEXT_PUBLIC_API_BASE_URL missing: fail closed.
    result = { ok: false, status: 500, code: "server_error", message: "" };
  }

  if (!result.ok) {
    const { status, code } = result;
    const message =
      status === 401 || status === 422
        ? "That email and password don’t match an account."
        : status === 429
          ? "Too many sign-in attempts. Please wait a few minutes and try again."
          : status === 0
            ? "Can’t reach the server. Please try again."
            : "Sign-in is unavailable right now. Please try again later.";
    const response = NextResponse.json({ data: null, error: { code, message } }, { status: status || 503 });
    if (result.retryAfter) response.headers.set("Retry-After", result.retryAfter);
    return response;
  }

  let cookies: Awaited<ReturnType<typeof authCookies>>;
  try {
    cookies = await authCookies(result.tokens);
  } catch {
    // e.g. SESSION_SECRET missing in production: fail closed.
    return NextResponse.json(
      { data: null, error: { code: "server_error", message: "Sign-in is unavailable right now. Please try again later." } },
      { status: 500 },
    );
  }

  const redirectTo = safeRedirect(typeof body?.next === "string" ? body.next : null, result.tokens.user.role);
  const response = NextResponse.json({ data: { redirectTo }, error: null });
  for (const c of cookies) response.cookies.set(c.name, c.value, c.options);
  return response;
}
