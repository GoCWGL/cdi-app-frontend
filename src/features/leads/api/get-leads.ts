// Server-only: reads the in-memory lead store.
import type { Lead, LeadMonth, LeadsData } from "../types";
import { getImportedLeads } from "./imported-leads";
import { leadFilters, sampleLeadCounts, sampleLeads } from "./mock-data";

const monthLabel = (bucket: string) => {
  const [mon, year] = bucket.split(" ");
  const full = new Date(`${mon} 1, ${year}`).toLocaleString("en-US", { month: "long" });
  return `${full} ${year}`;
};

const monthTime = (bucket: string) => new Date(`1 ${bucket}`).getTime();

// TODO(api): replace with apiRequest<Lead[]>("/clients/{id}/leads") via lib/api.
/**
 * Every lead of one client, newest added first: the ones an admin added or
 * imported, then the client's sample leads. The single source for every lead
 * count shown anywhere (Client Progress, Clients, the profile and the portal).
 */
export function getClientLeads(clientId: string): Lead[] {
  const sample = sampleLeads.slice(0, sampleLeadCounts[clientId] ?? 0).map((lead) => ({ ...lead, id: `${clientId}-${lead.id}` }));
  return [...getImportedLeads(clientId), ...sample];
}

/** A client's lead total, all months combined: "All time" on their Leads page. */
export function countClientLeads(clientId: string): number {
  return getClientLeads(clientId).length;
}

/** The client's Leads page: their leads, with month totals counted from those leads. */
export async function getLeads(clientId: string): Promise<LeadsData> {
  const leads = getClientLeads(clientId);

  const counts = new Map<string, number>();
  for (const lead of leads) counts.set(lead.month, (counts.get(lead.month) ?? 0) + 1);
  // "All" first, then newest month first: the page opens on the latest month.
  const months: LeadMonth[] = [
    { id: "All", label: "All time", total: leads.length },
    ...[...counts.entries()].sort(([a], [b]) => monthTime(b) - monthTime(a)).map(([id, total]) => ({ id, label: monthLabel(id), total })),
  ];

  return { ...leadFilters, months, leads };
}
