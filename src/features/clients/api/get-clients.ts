import { cacheLife, cacheTag } from "next/cache";
import { getProducts } from "@/features/finance/api/get-finance";
import { getImportedLeads } from "@/features/leads/api/imported-leads";
import { monthBucket } from "@/features/leads/lib/lead-month";
import { findClientLoginEmail } from "@/lib/auth/mock-users";
import { today } from "@/lib/time/today";
import type { ClientAccount } from "../types";
import { listStoredClients } from "./clients-store";

// TODO(api): replace with apiRequest calls via lib/api ("/clients", "/clients/{id}").

/** Cache tag for client data; actions that change clients, packages or leads update it. */
export const CLIENTS_TAG = "clients";

/**
 * Clients with their plan name from Finance → Products & Packages, and this
 * month's lead count including leads added on Client Progress.
 */
export async function getClients(): Promise<ClientAccount[]> {
  // Cached so pages that list clients can be prerendered and prefetched, which
  // keeps menu switches instant. The actions that change clients, packages or
  // imported leads update CLIENTS_TAG; "this month" refreshes hourly.
  "use cache";
  cacheLife("hours");
  cacheTag(CLIENTS_TAG);
  const { products } = await getProducts();
  const names = new Map(products.map((p) => [p.id, p.name]));
  const thisMonth = monthBucket(await today());
  return listStoredClients().map(({ loginSentAt, ...c }) => ({
    ...c,
    plan: names.get(c.planId) ?? "No package",
    // Clients added before contracts existed have none.
    contract: c.contract ?? null,
    leadsThisMonth: c.leadsThisMonth + getImportedLeads(c.id).filter((lead) => lead.month === thisMonth).length,
    portalLogin: portalLoginOf(c.id, loginSentAt),
  }));
}

export async function getClientAccount(clientId: string): Promise<ClientAccount | null> {
  return (await getClients()).find((client) => client.id === clientId) ?? null;
}

function portalLoginOf(clientId: string, sentAt: string | undefined): ClientAccount["portalLogin"] {
  const email = findClientLoginEmail(clientId);
  return email ? { email, sentAt: sentAt ?? null } : null;
}
