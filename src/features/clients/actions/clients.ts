"use server";

import { revalidatePath, updateTag } from "next/cache";
import { routes } from "@/config/routes";
import { getPackages } from "@/features/finance/api/get-finance";
import { requireSession } from "@/lib/auth/session";
import { findStoredClient, insertClient, listStoredClients, replaceClient } from "../api/clients-store";
import { CLIENTS_TAG } from "../api/get-clients";
import type { StoredClient } from "../api/mock-data";
import { contractLengths, isMonthKey } from "../lib/contract";
import { clientStatuses, type ClientInput, type ClientResult } from "../types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SUPPORT_EMAIL = "support@championdentists.com";
const TITLE = /^(dr|mr|mrs|ms)\.?\s+/i;

const clean = (value: unknown, max: number) => (typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, max) : "");

const initialsOf = (name: string) =>
  name
    .replace(TITLE, "")
    .split(/[\s&-]+/)
    .filter((word) => /^[a-z0-9]/i.test(word))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("") || "?";

const slugOf = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "client";

type Fields = Pick<StoredClient, "businessName" | "displayName" | "initials" | "planId" | "status" | "contract" | "primaryContact">;

/**
 * Validates the form on the server. `current` is the client being edited: it
 * may keep a package that is no longer active, but can't switch to one.
 */
async function parse(input: ClientInput, current?: StoredClient): Promise<{ ok: true; fields: Fields } | { ok: false; error: string }> {
  const businessName = clean(input?.businessName, 120);
  const displayName = clean(input?.displayName, 60) || businessName;
  const contactName = clean(input?.contactName, 120);
  const contactRole = clean(input?.contactRole, 60) || "Owner";
  const contactEmail = clean(input?.contactEmail, 200).toLowerCase();
  const keepsPlan = current && input?.planId === current.planId;
  const plan = keepsPlan ? { id: current.planId } : (await getPackages()).find((p) => p.id === input?.planId);
  const status = clientStatuses.find((s) => s === input?.status);
  const months = contractLengths.find((n) => String(n) === input?.contractMonths);
  const startMonth = clean(input?.contractStart, 7);

  if (!businessName) return { ok: false, error: "Enter the client’s business name." };
  if (!contactName) return { ok: false, error: "Enter the primary contact’s name." };
  if (!EMAIL.test(contactEmail)) return { ok: false, error: "Enter a valid email for the primary contact." };
  if (!plan) return { ok: false, error: "Choose a package from Products & Packages." };
  if (!months) return { ok: false, error: "Choose a contract length." };
  if (!isMonthKey(startMonth)) return { ok: false, error: "Choose the month the contract starts." };
  if (!status) return { ok: false, error: "Choose a status." };

  if (listStoredClients().some((c) => c.id !== current?.id && c.businessName.toLowerCase() === businessName.toLowerCase())) {
    return { ok: false, error: `A client named “${businessName}” already exists.` };
  }

  return {
    ok: true,
    fields: {
      businessName,
      displayName,
      initials: initialsOf(businessName),
      planId: plan.id,
      status,
      contract: { startMonth, months },
      primaryContact: {
        name: contactName,
        firstName: contactName.replace(TITLE, "").split(" ")[0],
        initials: initialsOf(contactName),
        role: contactRole,
        email: contactEmail,
      },
    },
  };
}

function refresh() {
  updateTag(CLIENTS_TAG);
  revalidatePath(routes.admin.clients);
  revalidatePath(routes.admin.clientProgress);
  // Package practice counts.
  revalidatePath(routes.admin.products);
  // Names and contacts shown in the portals.
  revalidatePath("/admin", "layout");
  revalidatePath("/client", "layout");
}

/** Admin-only: creates a client account and its portal. */
export async function addClient(input: ClientInput): Promise<ClientResult> {
  await requireSession("admin");
  const res = await parse(input);
  if (!res.ok) return res;

  const taken = new Set(listStoredClients().map((c) => c.id));
  const base = slugOf(res.fields.businessName);
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;

  insertClient({ id, ...res.fields, leadsThisMonth: 0, supportEmail: SUPPORT_EMAIL });
  refresh();
  return { ok: true, clientId: id, businessName: res.fields.businessName };
}

/** Admin-only: edits a client. The id (and so the portal address) stays the same. */
export async function updateClient(id: string, input: ClientInput): Promise<ClientResult> {
  await requireSession("admin");
  const current = typeof id === "string" ? findStoredClient(id) : undefined;
  if (!current) return { ok: false, error: "That client no longer exists." };

  const res = await parse(input, current);
  if (!res.ok) return res;

  replaceClient({ ...current, ...res.fields });
  refresh();
  return { ok: true, clientId: current.id, businessName: res.fields.businessName };
}
