"use server";

import { revalidatePath } from "next/cache";
import { routes } from "@/config/routes";
import { runAction, serverApi } from "@/lib/api/server";
import { authorizeAdmin, FORBIDDEN, isSafeId } from "@/lib/auth/session";
import type { LeadImportResult, LeadImportRow } from "../types";

const MAX_ROWS = 1000;
const FIELDS = ["office", "month", "name", "channel", "phone", "email", "status", "stage", "source", "notes", "address", "city", "state", "country", "code"] as const;

/**
 * Admin-only: adds leads to one client's portal. The CRM Server re-validates
 * every row; the browser's preview is only a convenience.
 */
export async function importLeads(clientId: string, rows: LeadImportRow[]): Promise<LeadImportResult> {
  if (!(await authorizeAdmin("leads"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(clientId)) return { ok: false, error: "Choose a client to import leads for." };
  if (!Array.isArray(rows) || rows.length === 0) return { ok: false, error: "The file has no lead rows." };
  if (rows.length > MAX_ROWS) return { ok: false, error: `Import at most ${MAX_ROWS} leads at a time.` };

  // Send only the known columns, as strings.
  const clean = rows.map((row) =>
    Object.fromEntries(FIELDS.map((f) => [f, typeof row?.[f] === "string" ? row[f] : ""])),
  );
  const res = await runAction(() =>
    serverApi<{ imported: number; skipped: number; errors: string[] }>(`/clients/${encodeURIComponent(clientId)}/leads/import`, {
      method: "POST",
      body: { rows: clean },
    }),
  );
  if (!res.ok) return res;
  if (res.value.imported === 0) {
    return { ok: false, error: "No valid rows: every lead needs a name, emails must be valid, and months must read like “Nov 2026”." };
  }

  // An admin's full profile of the client and their view of the client's portal.
  revalidatePath("/admin/clients/[clientId]", "layout");
  revalidatePath("/client", "layout");
  // Lead totals on Clients, Client Progress and the dashboard include these.
  revalidatePath(routes.admin.clients);
  revalidatePath(routes.admin.clientProgress);
  return { ok: true, imported: res.value.imported, skipped: res.value.skipped };
}
