import { NextResponse, type NextRequest } from "next/server";
import { homeFor, SESSION_COOKIE, verifySession } from "@/lib/auth/session-token";

// Optimistic route protection (deny by default). Layouts re-check with
// requireSession(), and the backend enforces permissions on every request.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);

  // "/" and "/login": send signed-in users straight to their portal.
  if (pathname === "/" || pathname === "/login") {
    if (session) return NextResponse.redirect(new URL(homeFor(session.role), request.url));
    if (pathname === "/") return NextResponse.redirect(new URL("/login", request.url));
    return NextResponse.next();
  }

  const area = pathname.startsWith("/admin") ? "admin" : "client";

  if (!session) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  }

  if (session.role !== area) {
    return NextResponse.redirect(new URL(homeFor(session.role), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/admin/:path*", "/client/:path*"],
};
