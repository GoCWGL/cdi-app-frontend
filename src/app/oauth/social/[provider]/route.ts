import { NextResponse, type NextRequest } from "next/server";
import { serverApi } from "@/lib/api/server";
import { getSession } from "@/lib/auth/session";
import { homeFor } from "@/lib/auth/session-token";
import { isApiError } from "@/utils/errors";

// GET /oauth/social/:provider — where Facebook, LinkedIn, TikTok and X send the
// browser back after the person signs in to connect an account. This is the
// redirect URI registered in each platform's developer app.
//
// The CRM Server trades the code for the account (only for the same signed-in
// person who started it, once), then the browser goes back to the portal page
// that started it: ?connected=Facebook, ?pick=<id> to choose among several
// accounts, or ?social_error=<message>.

const PROVIDERS = new Set(["meta", "linkedin", "tiktok", "x"]);
/** Only the portal's own pages: /client/… or /admin/clients/:id/…. */
const RETURN_TO = /^\/(client|admin\/clients\/[a-z0-9-]+)(\/[a-z0-9-]+)*$/;

type Callback = { returnTo: string; connected: string[]; pickId: string | null; error: string | null };

const clip = (value: string | null, max: number) => (value ? value.slice(0, max) : null);

export async function GET(request: NextRequest, { params }: RouteContext<"/oauth/social/[provider]">) {
  const { provider } = await params;
  const session = await getSession();
  const home = new URL(session ? homeFor(session.role) : "/login", request.url);
  const q = request.nextUrl.searchParams;
  const state = q.get("state");
  if (!session || !PROVIDERS.has(provider) || !state || state.length > 200) return NextResponse.redirect(home);

  // A platform's own error (the person clicked Cancel) has no code; the CRM
  // Server still answers with the page to go back to.
  const body = { state, code: clip(q.get("code"), 2000), error: clip(q.get("error") ?? q.get("error_code"), 500) };
  let result: Callback;
  try {
    result = await serverApi<Callback>(`/social-oauth/${provider}/callback`, { method: "POST", body });
  } catch (error) {
    if (!isApiError(error)) throw error;
    home.searchParams.set("social_error", error.isNotFound || error.isForbidden ? "That sign-in expired. Click Connect to try again." : "Couldn’t finish connecting. Please try again.");
    return NextResponse.redirect(home);
  }

  const back = RETURN_TO.test(result.returnTo) ? new URL(result.returnTo, request.url) : home;
  if (result.error) back.searchParams.set("social_error", result.error);
  else if (result.pickId) back.searchParams.set("pick", result.pickId);
  else if (result.connected.length) back.searchParams.set("connected", result.connected.join(","));
  return NextResponse.redirect(back);
}
