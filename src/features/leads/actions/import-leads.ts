"use server";

import { revalidatePath } from "next/cache";
import { getClientAccount } from "@/features/clients/api/get-clients";
import { requireSession } from "@/lib/auth/session";
import { addImportedLeads } from "../api/imported-leads";
import { leadSources, offices, type Lead, type LeadImportResult, type LeadImportRow, type LeadSource, type Office } from "../types";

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
  const month = now.toLocaleString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
  const stamp = now.getTime().toString(36);

  const leads: Lead[] = [];
  for (const row of rows) {
    const name = clean(row?.name, 120);
    const email = clean(row?.email, 200);
    if (!name || (email && !EMAIL.test(email))) continue;
    leads.push({
      id: `imp-${stamp}-${leads.length}`,
      office: pick<Office>(clean(row.office, 40), offices, offices[0]),
      month,
      name,
      channel: clean(row.channel, 40) || "Imported list",
      phone: clean(row.phone, 40),
      email,
      status: "New",
      stage: "Inquiry",
      source: pick<LeadSource>(clean(row.source, 40), leadSources, "Community event"),
      notes: clean(row.notes, 1000),
    });
  }

  if (leads.length === 0) return { ok: false, error: "No valid rows: every lead needs a name, and emails must be valid." };

  addImportedLeads(account.id, leads);
  revalidatePath("/admin/clients/[clientId]/portal", "layout");
  revalidatePath("/client", "layout");

  return { ok: true, imported: leads.length, skipped: rows.length - leads.length };
}
