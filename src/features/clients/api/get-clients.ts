import { cacheLife, cacheTag } from "next/cache";
import { getProducts } from "@/features/finance/api/get-finance";
import { countClientLeads } from "@/features/leads/api/get-leads";
import { findClientLoginEmail } from "@/lib/auth/mock-users";
import type { ClientAccount } from "../types";
import { listStoredClients } from "./clients-store";

// TODO(api): replace with apiRequest calls via lib/api ("/clients", "/clients/{id}").

/** Cache tag for client data; actions that change clients, packages or leads update it. */
export const CLIENTS_TAG = "clients";

/**
 * Clients with their plan name from Finance → Products & Packages, and this
 * lead total (all months), counted from the client's leads (the same ones their Leads page lists).
 */
export async function getClients(): Promise<ClientAccount[]> {
  // Cached so pages that list clients can be prerendered and prefetched, which
  // keeps menu switches instant. The actions that change clients, packages or
  // imported leads update CLIENTS_TAG.
  "use cache";
  cacheLife("hours");
  cacheTag(CLIENTS_TAG);
  const { products } = await getProducts();
  const names = new Map(products.map((p) => [p.id, p.name]));
  return listStoredClients().map(({ loginSentAt, ...c }) => ({
    ...c,
    plan: names.get(c.planId) ?? "No package",
    // Clients added before contracts existed have none.
    contract: c.contract ?? null,
    totalLeads: countClientLeads(c.id),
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
