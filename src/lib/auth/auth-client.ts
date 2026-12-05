// Browser-side calls to the app's own auth route handlers (the BFF), so
// components never call fetch directly. Tokens stay in httpOnly cookies.

import { routes } from "@/config/routes";

export type SignInResult = { ok: true; redirectTo: string } | { ok: false; message: string };

export async function signIn(email: string, password: string, next?: string | null): Promise<SignInResult> {
  try {
    const response = await fetch(routes.api.login, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, next }),
    });
    const payload = (await response.json().catch(() => null)) as
      | { data: { redirectTo: string } | null; error: { message: string } | null }
      | null;
    if (response.ok && payload?.data) return { ok: true, redirectTo: payload.data.redirectTo };
    return { ok: false, message: payload?.error?.message ?? "Sign-in failed. Please try again." };
  } catch {
    return { ok: false, message: "Can’t reach the server. Check your connection and try again." };
  }
}

export async function signOut(): Promise<void> {
  await fetch(routes.api.logout, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).catch(() => undefined);
}
