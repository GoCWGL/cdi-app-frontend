"use server";

import { redirect } from "next/navigation";
import { routes } from "@/config/routes";
import { runAction, serverApi } from "@/lib/api/server";
import { authorizeAdmin, FORBIDDEN, isSafeId } from "@/lib/auth/session";
import type { ClientAccount, ClientInput, ClientResult } from "../types";
import { refreshClients } from "./refresh";

// The CRM Server validates the form (package, contract, unique name) and
// assigns the client's id, which is also its portal address.

function body(input: ClientInput) {
  return {
    businessName: input?.businessName ?? "",
    displayName: input?.displayName ?? "",
    planId: input?.planId ?? "",
    status: input?.status ?? "",
    contractStart: input?.contractStart ?? "",
    contractMonths: Number(input?.contractMonths) || 0,
    contactName: input?.contactName ?? "",
    contactRole: input?.contactRole ?? "",
    contactEmail: input?.contactEmail ?? "",
  };
}

/** Admin-only: creates a client account and its portal. */
export async function addClient(input: ClientInput): Promise<ClientResult> {
  if (!(await authorizeAdmin("clients"))) return { ok: false, error: FORBIDDEN };
  const res = await runAction(() => serverApi<ClientAccount>("/clients", { method: "POST", body: body(input) }));
  if (!res.ok) return res;
  refreshClients();
  return { ok: true, clientId: res.value.id, businessName: res.value.businessName };
}

/** Admin-only: edits a client. The id (and so the portal address) stays the same. */
export async function updateClient(id: string, input: ClientInput): Promise<ClientResult> {
  if (!(await authorizeAdmin("clients"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(id)) return { ok: false, error: "That record wasn’t found." };
  const res = await runAction(() =>
    serverApi<ClientAccount>(`/clients/${encodeURIComponent(String(id))}`, { method: "PUT", body: body(input) }),
  );
  if (!res.ok) return res;
  refreshClients(res.value.id);
  return { ok: true, clientId: res.value.id, businessName: res.value.businessName };
}

/**
 * Admin-only: deletes a client with everything they own, billing included, and
 * opens the client list. Redirecting here, not in the browser, keeps the
 * deleted client's page from reloading as "not found".
 */
export async function deleteClient(id: string): Promise<{ ok: false; error: string }> {
  if (!(await authorizeAdmin("clients"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(id)) return { ok: false, error: "That record wasn’t found." };
  const res = await runAction(() => serverApi(`/clients/${encodeURIComponent(String(id))}`, { method: "DELETE" }));
  if (!res.ok) return res;
  refreshClients();
  redirect(routes.admin.clients);
}
