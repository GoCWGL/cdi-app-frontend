"use server";

import { revalidatePath } from "next/cache";
import { routes } from "@/config/routes";
import { runAction, serverApi } from "@/lib/api/server";
import { authorizeAdmin, FORBIDDEN } from "@/lib/auth/session";
import type { ContactImportResult, ContactImportRow } from "../types";

const MAX_ROWS = 2000;
const MAX_TAGS = 20;
const LIMITS = { name: 200, email: 254, phone: 60, company: 200, role: 120, lifecycle: 40, owner: 200, source: 120 } as const;
const FIELDS = Object.keys(LIMITS) as (keyof typeof LIMITS)[];

const text = (value: unknown, max: number) => (typeof value === "string" ? value.slice(0, max) : "");

/**
 * Super Admin only: adds contacts and creates any tag they carry that doesn't
 * exist yet. The CRM Server checks the role and every row again.
 */
export async function importContacts(rows: ContactImportRow[]): Promise<ContactImportResult> {
  if (!(await authorizeAdmin("super"))) return { ok: false, error: FORBIDDEN };
  if (!Array.isArray(rows) || rows.length === 0) return { ok: false, error: "The file has no contact rows." };
  if (rows.length > MAX_ROWS) return { ok: false, error: `Import at most ${MAX_ROWS} contacts at a time.` };

  // Send only known fields, as bounded strings, whatever the browser posted.
  const clean = rows.map((row) => ({
    ...Object.fromEntries(FIELDS.map((f) => [f, text(row?.[f], LIMITS[f])])),
    tags: Array.isArray(row?.tags) ? row.tags.slice(0, MAX_TAGS).map((t) => text(t, 40)).filter(Boolean) : [],
  }));

  const res = await runAction(() =>
    serverApi<{ imported: number; updated: number; skipped: number; errors: string[]; tagsCreated: string[] }>(
      "/contacts/import",
      { method: "POST", body: { rows: clean } },
    ),
  );
  if (!res.ok) return res;

  revalidatePath(routes.admin.contacts);
  revalidatePath(routes.admin.tags);
  revalidatePath(routes.admin.dashboard);
  return { ok: true, ...res.value };
}
