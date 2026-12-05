import { serverGet } from "@/lib/api/server";
import type { LeadsData } from "../types";

/**
 * The client's Leads page: their leads, newest first, with "All time" and
 * per-month totals counted by the CRM Server from those same leads.
 */
export async function getLeads(clientId: string): Promise<LeadsData> {
  return serverGet<LeadsData>(`/clients/${encodeURIComponent(clientId)}/leads`);
}
