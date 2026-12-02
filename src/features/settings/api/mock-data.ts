import type { SettingsData } from "../types";

// Sample data from the design. Remove once the API is wired up.

export const mockSettings: SettingsData = {
  business: {
    name: "Lakeview Dental Group",
    website: "lakeviewdental.co",
    phone: "(503) 555-0100",
    billingEmail: "billing@lakeviewdental.co",
  },
  offices: [
    { name: "Downtown", tone: "sky" },
    { name: "Westside", tone: "violet" },
    { name: "Northgate", tone: "green" },
  ],
  notifications: [
    { key: "lead_email", label: "New lead alerts by email", description: "Instant email for every new lead", enabled: true },
    { key: "lead_sms", label: "New lead alerts by SMS", description: "Text message to (503) 555-0100", enabled: false },
    { key: "weekly", label: "Weekly summary", description: "Every Monday at 8:00 AM", enabled: true },
    { key: "monthly", label: "Monthly report", description: "Full lead report on the 1st", enabled: true },
    { key: "news", label: "Announcements", description: "Campaign and service updates from Champion Dentists & Doctors", enabled: true },
  ],
  security: [
    { key: "twofa", label: "Two-step verification", description: "Ask for a code when signing in on a new device", enabled: true },
    { key: "alerts", label: "Sign-in alerts", description: "Email me when someone signs in to the portal", enabled: false },
  ],
  socials: [
    { name: "Facebook", mark: "Fb", tone: "info", connected: true, handle: "Lakeview Dental Group" },
    { name: "Instagram", mark: "Ig", tone: "pink", connected: true, handle: "@lakeviewdental" },
    { name: "LinkedIn", mark: "In", tone: "ocean", connected: false },
    { name: "YouTube", mark: "Yt", tone: "danger", connected: false },
    { name: "Google Business Profile", mark: "G", tone: "success", connected: false },
  ],
  team: [
    { id: "m1", name: "Dr. Dana Reyes", email: "dana@lakeviewdental.co", role: "Owner", tone: "sky" },
    { id: "m2", name: "Kevin Shaw", email: "kevin@lakeviewdental.co", role: "Manager", tone: "green" },
    { id: "m3", name: "Mia Torres", email: "frontdesk@lakeviewdental.co", role: "Viewer", tone: "pink" },
  ],
};
