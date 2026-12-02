import type { ProfileData } from "../types";
import { mockProfile } from "./mock-data";

// TODO(api): replace with apiRequest<ProfileData>("/me") via lib/api.
// Password changes must go through a POST route handler, never client-side storage.
export async function getProfile(clientId: string): Promise<ProfileData> {
  void clientId; // sample data is shared by every client for now
  return mockProfile;
}
