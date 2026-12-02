import type { LeadsData } from "../types";
import { mockLeads } from "./mock-data";

// TODO(api): replace with apiRequest<LeadsData>("/portal/leads", { query }) via lib/api.
export async function getLeads(clientId: string): Promise<LeadsData> {
  void clientId; // sample data is shared by every client for now
  return mockLeads;
}
