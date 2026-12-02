import type { AnnouncementsData } from "../types";

// Sample data from the design. Remove once the API is wired up.

export const mockAnnouncements: AnnouncementsData = {
  notificationEmail: "dana@lakeviewdental.co",
  announcements: [
    {
      id: "1",
      category: "Campaign",
      title: "Holiday whitening campaign goes live Dec 8",
      body: "Your December promo ads are approved and scheduled across Facebook and Instagram for all three offices. New leads will appear in your Leads tab within minutes of coming in.",
      date: "Today",
      cta: "View creatives",
      pinned: true,
      unread: true,
      from: "Champion Dentists & Doctors Team",
    },
    {
      id: "2",
      category: "Report",
      title: "Your November lead report is ready",
      body: "42 new leads in November, up 17% on October. Facebook Ads drove the most volume and Google Ads the most bookings. The full breakdown by office is attached.",
      date: "Yesterday",
      cta: "Download report",
      pinned: false,
      unread: true,
      from: "Champion Dentists & Doctors Team",
    },
    {
      id: "3",
      category: "Service update",
      title: "New: connect your Google Business Profile",
      body: "You can now link your Google Business Profile in Settings so we can track calls and direction requests alongside your other lead sources.",
      date: "Nov 26",
      cta: "Connect now",
      pinned: false,
      unread: false,
      from: "Champion Dentists & Doctors Team",
    },
    {
      id: "4",
      category: "Reminder",
      title: "Limited support hours Dec 24–26",
      body: "Our team will monitor campaigns and urgent messages, with replies within 24 hours. Normal hours resume Dec 28.",
      date: "Nov 20",
      pinned: false,
      unread: false,
      from: "Champion Dentists & Doctors Team",
    },
    {
      id: "5",
      category: "Report",
      title: "October lead report",
      body: "36 leads, with Westside booking the most new-patient appointments. We tested two new ad headlines; the winner is now live.",
      date: "Nov 2",
      cta: "Download report",
      pinned: false,
      unread: false,
      from: "Champion Dentists & Doctors Team",
    },
  ],
  upcoming: [
    { id: "u1", month: "Dec", day: "8", title: "Holiday campaign launch", sub: "All offices" },
    { id: "u2", month: "Dec", day: "15", title: "Monthly strategy call", sub: "30 min · Video" },
    { id: "u3", month: "Jan", day: "5", title: "December lead report", sub: "Delivered by email" },
  ],
};
