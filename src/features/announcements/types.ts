export type AnnouncementCategory = "Campaign" | "Report" | "Service update" | "Reminder";

export type Announcement = {
  id: string;
  category: AnnouncementCategory;
  title: string;
  body: string;
  date: string;
  cta?: string;
  pinned: boolean;
  unread: boolean;
  from: string;
};

export type UpcomingItem = { id: string; month: string; day: string; title: string; sub: string };

export type AnnouncementsData = {
  announcements: Announcement[];
  upcoming: UpcomingItem[];
  notificationEmail: string;
};
