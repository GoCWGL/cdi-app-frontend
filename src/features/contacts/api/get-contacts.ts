import { getClients } from "@/features/clients/api/get-clients";
import type { ContactsData } from "../types";
import { mockContacts } from "./mock-data";

// TODO(api): replace with apiRequest<Paginated<Contact>>("/contacts", { query }) via lib/api.
export async function getContacts(): Promise<ContactsData> {
  // "Active clients" counts the Clients page's active accounts, so the two pages (and the dashboard) agree.
  const active = (await getClients()).filter((c) => c.status === "Active").length;
  return {
    ...mockContacts,
    views: mockContacts.views.map((v) => (v.lifecycle === "Client" ? { ...v, count: String(active) } : v)),
  };
}
