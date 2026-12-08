// Server-only: the public unsubscribe link in campaign emails (no sign-in).
import { requireApiBaseUrl } from "@/config/env";

/** Records the unsubscribe the signed token names. False when the link isn't valid. */
export async function unsubscribe(token: string): Promise<boolean> {
  if (!/^[A-Za-z0-9_-]{1,60}\.[A-Za-z0-9_-]{10,40}$/.test(token)) return false;
  const url = new URL("public/email/unsubscribe", requireApiBaseUrl().replace(/\/?$/, "/"));
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ token }),
    cache: "no-store",
  }).catch(() => null);
  if (!response) throw new Error("The CRM Server couldn’t be reached.");
  if (response.status === 404 || response.status === 422) return false;
  if (!response.ok) throw new Error(`Unsubscribe failed (${response.status}).`);
  return true;
}
