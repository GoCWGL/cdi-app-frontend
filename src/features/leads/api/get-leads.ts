import type { LeadMonth, LeadsData } from "../types";
import { getImportedLeads } from "./imported-leads";
import { mockLeads } from "./mock-data";

const monthLabel = (bucket: string) => {
  const [mon, year] = bucket.split(" ");
  const full = new Date(`${mon} 1, ${year}`).toLocaleString("en-US", { month: "long" });
  return `${full} ${year}`;
};

// TODO(api): replace with apiRequest<LeadsData>("/portal/leads", { query }) via lib/api.
// Until then every client shares the sample leads, plus any leads an admin imported for them.
export async function getLeads(clientId: string): Promise<LeadsData> {
  const imported = getImportedLeads(clientId);
  if (imported.length === 0) return mockLeads;

  const months: LeadMonth[] = mockLeads.months.map((m) => ({ ...m }));
  for (const lead of imported) {
    const all = months.find((m) => m.id === "All");
    if (all) all.total += 1;
    let bucket = months.find((m) => m.id === lead.month);
    if (!bucket) {
      bucket = { id: lead.month, label: monthLabel(lead.month), total: 0 };
      months.push(bucket);
    }
    bucket.total += 1;
  }

  // "All" first, then newest month first: the portal opens on the first month tile.
  const time = (m: LeadMonth) => (m.id === "All" ? Infinity : new Date(`1 ${m.id}`).getTime());
  months.sort((a, b) => time(b) - time(a));

  return { ...mockLeads, months, leads: [...imported, ...mockLeads.leads] };
}
