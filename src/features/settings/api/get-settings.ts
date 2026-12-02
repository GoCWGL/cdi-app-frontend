import type { SettingsData } from "../types";
import { mockSettings } from "./mock-data";

// TODO(api): replace with apiRequest<SettingsData>("/portal/settings") via lib/api.
// Saving should be a PATCH (via a Server Action or route handler), never a GET.
export async function getSettings(clientId: string): Promise<SettingsData> {
  void clientId; // sample data is shared by every client for now
  return mockSettings;
}
