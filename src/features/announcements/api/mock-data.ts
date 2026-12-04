import type { AnnouncementsData } from "../types";

// Sample data from the design. Remove once the API is wired up.

export const mockAnnouncements: Omit<AnnouncementsData, "announcements"> = {
  notificationEmail: "dana@lakeviewdental.co",
  upcoming: [
    { id: "u1", month: "Dec", day: "8", title: "Holiday campaign launch", sub: "All offices" },
    { id: "u2", month: "Dec", day: "15", title: "Monthly strategy call", sub: "30 min · Video" },
    { id: "u3", month: "Jan", day: "5", title: "December lead report", sub: "Delivered by email" },
  ],
};
