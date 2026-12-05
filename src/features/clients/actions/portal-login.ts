"use server";

import { runAction, serverApi } from "@/lib/api/server";
import { authorizeAdmin, FORBIDDEN, isSafeId } from "@/lib/auth/session";
import type { PortalLoginResult } from "../types";
import { refreshClients } from "./refresh";

/**
 * Admin-only: the CRM Server sets up the client's portal sign-in for their
 * primary contact and emails it with a temporary password. Sending again
 * issues a new password and signs out the old one.
 */
export async function sendPortalLogin(clientId: string): Promise<PortalLoginResult> {
  if (!(await authorizeAdmin("clients"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(clientId)) return { ok: false, error: "That record wasn’t found." };
  const res = await runAction(() =>
    serverApi<{ email: string; sentAt: string }>(`/clients/${encodeURIComponent(String(clientId))}/portal-login`, { method: "POST" }),
  );
  if (!res.ok) return res;
  refreshClients(clientId);
  return { ok: true, email: res.value.email, sentAt: res.value.sentAt };
}
