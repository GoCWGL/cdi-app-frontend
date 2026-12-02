import type { AnnouncementsData } from "../types";
import { mockAnnouncements } from "./mock-data";

// TODO(api): replace with apiRequest<AnnouncementsData>("/portal/announcements") via lib/api,
// and persist "mark as read" with a POST instead of local state.
export async function getAnnouncements(clientId: string): Promise<AnnouncementsData> {
  void clientId; // sample data is shared by every client for now
  return mockAnnouncements;
}
