import { getClientAccount } from "@/features/clients/api/get-clients";
import { serverGet } from "@/lib/api/server";
import type { Announcement, AnnouncementsData } from "../types";

type ApiAnnouncement = Omit<Announcement, "date" | "ctaHref" | "cta" | "link"> & {
  at: string;
  cta: string | null;
  /** The CRM Server names the graphics page "socialPosts". */
  link: { route: NonNullable<Announcement["link"]>["route"] | "socialPosts"; postId?: string } | null;
};

/** "Dec 4" from an ISO time, fixed to UTC so server and browser agree. */
const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/**
 * The client's announcements, newest first. The CRM Server builds them from
 * the client's leads, graphics in approval and billing, and remembers which ones the
 * client marked as read.
 */
export async function getAnnouncements(clientId: string): Promise<AnnouncementsData> {
  const [items, account] = await Promise.all([
    serverGet<ApiAnnouncement[]>(`/clients/${encodeURIComponent(clientId)}/announcements`),
    getClientAccount(clientId),
  ]);
  const announcements = items.map(({ at, cta, link, ...a }): Announcement => ({
    ...a,
    date: shortDate(at),
    ...(cta ? { cta } : {}),
    ...(link ? { link: { route: link.route === "socialPosts" ? "graphicsApproval" : link.route, ...(link.postId ? { postId: link.postId } : {}) } } : {}),
  }));
  // TODO(api): "Coming up" has no CRM Server endpoint yet, so it stays hidden.
  return { announcements, upcoming: [], notificationEmail: account?.primaryContact.email ?? "your email" };
}
