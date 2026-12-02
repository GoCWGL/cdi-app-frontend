import { getProducts } from "@/features/finance/api/get-finance";
import { getImportedLeads } from "@/features/leads/api/imported-leads";
import { monthBucket } from "@/features/leads/lib/lead-month";
import type { ClientAccount } from "../types";
import { listStoredClients } from "./clients-store";

// TODO(api): replace with apiRequest calls via lib/api ("/clients", "/clients/{id}").

/**
 * Clients with their plan name from Finance → Products & Packages, and this
 * month's lead count including leads added on Client Progress.
 */
export async function getClients(): Promise<ClientAccount[]> {
  const { products } = await getProducts();
  const names = new Map(products.map((p) => [p.id, p.name]));
  const thisMonth = monthBucket();
  return listStoredClients().map((c) => ({
    ...c,
    plan: names.get(c.planId) ?? "No package",
    // Clients added before contracts existed have none.
    contract: c.contract ?? null,
    leadsThisMonth: c.leadsThisMonth + getImportedLeads(c.id).filter((lead) => lead.month === thisMonth).length,
  }));
}

export async function getClientAccount(clientId: string): Promise<ClientAccount | null> {
  return (await getClients()).find((client) => client.id === clientId) ?? null;
}
