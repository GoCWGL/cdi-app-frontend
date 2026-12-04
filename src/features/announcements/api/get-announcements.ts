import { today } from "@/lib/time/today";
import type { AnnouncementsData } from "../types";
import { mockAnnouncements } from "./mock-data";
import { readAnnouncementIds } from "./read-store";
import { billingAnnouncements } from "./sources/billing";
import { leadAnnouncements } from "./sources/leads";
import { socialPostAnnouncements } from "./sources/social-posts";

// TODO(api): replace with apiRequest<AnnouncementsData>("/portal/announcements") via lib/api.

/**
 * The client's announcements, newest first: their leads, social posts and
 * billing. Ones the client marked as read come back read.
 */
export async function getAnnouncements(clientId: string): Promise<AnnouncementsData> {
  const now = await today();
  const sources = await Promise.all([leadAnnouncements(clientId, now), socialPostAnnouncements(clientId), billingAnnouncements(clientId, now.getUTCFullYear())]);
  const read = readAnnouncementIds(clientId);
  const announcements = sources
    .flat()
    .sort((a, b) => b.at.localeCompare(a.at))
    .map(({ announcement: a }) => (read.has(a.id) ? { ...a, unread: false } : a));
  return { upcoming: mockAnnouncements.upcoming, notificationEmail: mockAnnouncements.notificationEmail, announcements };
}
