import type { ProfileData } from "../types";

// Sample data from the design. Remove once the API is wired up.

export const mockProfile: ProfileData = {
  firstName: "Dana",
  lastName: "Reyes",
  displayName: "Dr. Dana Reyes",
  initials: "DR",
  role: "Owner",
  businessName: "Lakeview Dental Group",
  email: "dana@lakeviewdental.co",
  phone: "(503) 555-0142",
  jobTitle: "Owner & lead dentist",
  timeZone: "Pacific Time (US & Canada)",
  timeZones: ["Pacific Time (US & Canada)", "Mountain Time", "Central Time", "Eastern Time"],
  twoFactorEnabled: true,
  memberSince: "Mar 2026",
  sessions: [
    { id: "d1", device: "MacBook Air · Chrome", kind: "laptop", location: "Portland, OR", lastActive: "This device", isCurrent: true },
    { id: "d2", device: "iPhone · Safari", kind: "phone", location: "Portland, OR", lastActive: "2 hours ago", isCurrent: false },
    { id: "d3", device: "Front desk PC · Edge", kind: "laptop", location: "Beaverton, OR", lastActive: "Yesterday", isCurrent: false },
  ],
};
