import type { PortalDashboardData } from "../types";
import { mockPortalDashboard } from "./mock-data";

// TODO(api): replace with apiRequest<PortalDashboardData>("/portal/dashboard") via lib/api.
export async function getPortalDashboard(clientId: string): Promise<PortalDashboardData> {
  void clientId; // sample data is shared by every client for now
  return mockPortalDashboard;
}
