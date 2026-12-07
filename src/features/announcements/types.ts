/** The portal only announces leads, graphics in approval and billing. The CRM Server still calls graphics "Social post". */
export const announcementCategories = ["Leads", "Social post", "Billing"] as const;
export type AnnouncementCategory = (typeof announcementCategories)[number];

/** What each category is called on screen. */
export const categoryLabel: Record<AnnouncementCategory, string> = { Leads: "Leads", "Social post": "Graphics approval", Billing: "Billing" };

export type Announcement = {
  id: string;
  category: AnnouncementCategory;
  title: string;
  body: string;
  date: string;
  cta?: string;
  /** Where the CTA goes; set by the portal screen for its own base path. */
  ctaHref?: string;
  /** Portal page (and, for a graphic, ?post=) the CTA opens. */
  link?: { route: "graphicsApproval" | "leads" | "memberships"; postId?: string };
  pinned: boolean;
  unread: boolean;
  from: string;
};

/** An announcement with an ISO time, so announcements from every source sort together. */
export type DatedAnnouncement = { at: string; announcement: Announcement };

export type UpcomingItem = { id: string; month: string; day: string; title: string; sub: string };

export type AnnouncementsData = {
  announcements: Announcement[];
  upcoming: UpcomingItem[];
  notificationEmail: string;
};
