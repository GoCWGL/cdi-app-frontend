import type { MembershipsData } from "../types";
import { mockMemberships } from "./mock-data";

// TODO(api): replace with apiRequest<MembershipsData>("/portal/memberships") via lib/api.
export async function getMemberships(clientId: string): Promise<MembershipsData> {
  void clientId; // sample data is shared by every client for now
  return mockMemberships;
}
