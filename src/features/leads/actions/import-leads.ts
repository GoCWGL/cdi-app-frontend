"use server";

import { revalidatePath, updateTag } from "next/cache";
import { CLIENTS_TAG } from "@/features/clients/api/get-clients";
import { routes } from "@/config/routes";
import { getClientAccount } from "@/features/clients/api/get-clients";
import { requireSession } from "@/lib/auth/session";
import { addImportedLeads } from "../api/imported-leads";
import { monthBucket, parseLeadMonth } from "../lib/lead-month";
import {
  leadSources,
  leadStages,
  leadStatuses,
  offices,
  type Lead,
  type LeadImportResult,
  type LeadImportRow,
  type LeadSource,
  type LeadStatus,
  type Office,
} from "../types";

const MAX_ROWS = 1000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const clean = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const pick = <T extends string>(value: string, options: readonly T[], fallback: T): T =>
  options.find((o) => o.toLowerCase() === value.toLowerCase()) ?? fallback;

/**
 * Admin-only: adds leads to one client's portal. Rows are re-validated here;
 * the browser's preview is only a convenience.
 */
export async function importLeads(clientId: string, rows: LeadImportRow[]): Promise<LeadImportResult> {
  await requireSession("admin");

  const account = typeof clientId === "string" ? await getClientAccount(clientId) : null;
  if (!account) return { ok: false, error: "Choose a client to import leads for." };
  if (!Array.isArray(rows) || rows.length === 0) return { ok: false, error: "The file has no lead rows." };
  if (rows.length > MAX_ROWS) return { ok: false, error: `Import at most ${MAX_ROWS} leads at a time.` };

  const now = new Date();
  const thisMonth = monthBucket(now);
  const stamp = now.getTime().toString(36);

  const leads: Lead[] = [];
  for (const row of rows) {
    const name = clean(row?.name, 120);
    const email = clean(row?.email, 200);
    const monthCell = clean(row?.month, 40);
    const month = monthCell ? parseLeadMonth(monthCell, now) : thisMonth;
    if (!name || (email && !EMAIL.test(email)) || !month) continue;
    leads.push({
      id: `imp-${stamp}-${leads.length}`,
      office: pick<Office>(clean(row.office, 40), offices, offices[0]),
      month,
      name,
      channel: clean(row.channel, 40) || "Imported list",
      phone: clean(row.phone, 40),
      email,
      status: pick<LeadStatus>(clean(row.status, 40), leadStatuses, "New"),
      stage: pick<string>(clean(row.stage, 40), leadStages, clean(row.stage, 40) || "Inquiry"),
      source: pick<LeadSource>(clean(row.source, 40), leadSources, "Community event"),
      notes: clean(row.notes, 1000),
    });
  }

  if (leads.length === 0) return { ok: false, error: "No valid rows: every lead needs a name, emails must be valid, and months must read like “Nov 2026”." };

  addImportedLeads(account.id, leads);
  updateTag(CLIENTS_TAG);
  // An admin's full profile of the client and their view of the client's portal.
  revalidatePath("/admin/clients/[clientId]", "layout");
  revalidatePath("/client", "layout");
  // Lead totals on Clients, Client Progress and the dashboard include these.
  revalidatePath(routes.admin.clients);
  revalidatePath(routes.admin.clientProgress);

  return { ok: true, imported: leads.length, skipped: rows.length - leads.length };
}
