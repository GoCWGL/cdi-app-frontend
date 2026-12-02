import type { DashboardData } from "../types";
import { mockDashboard } from "./mock-data";

// TODO(api): replace with apiRequest<DashboardData>("/dashboard") via lib/api.
export async function getDashboard(): Promise<DashboardData> {
  return mockDashboard;
}
