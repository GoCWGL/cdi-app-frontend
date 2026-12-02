import type { PortalDashboardData } from "../types";

// Sample data from the design. Remove once the API is wired up.

export const mockPortalDashboard: PortalDashboardData = {
  dateLabel: "Tuesday, December 1",
  kpis: [
    { label: "New leads", value: "42", delta: "+17%", sub: "vs October", icon: "targetSimple", tone: "primary" },
    { label: "Appointments booked", value: "17", delta: "+4", sub: "vs October", icon: "calendar", tone: "success" },
    { label: "Lead → patient", value: "26%", delta: "+3 pts", sub: "vs October", icon: "trendUp", tone: "info" },
    { label: "Open follow-ups", value: "9", delta: "In progress", sub: "by our team", icon: "checkSquare", tone: "warning" },
  ],
  monthlyLeads: [
    { month: "Jun", count: 24 },
    { month: "Jul", count: 29 },
    { month: "Aug", count: 31 },
    { month: "Sep", count: 35 },
    { month: "Oct", count: 36 },
    { month: "Nov", count: 42 },
  ],
  leadsSinceLabel: "leads since June",
  leadsSinceTotal: 197,
  sourcesMonth: "November",
  sources: [
    { name: "Facebook Ads", count: 16 },
    { name: "Google Ads", count: 11 },
    { name: "Website form", count: 8 },
    { name: "Instagram", count: 4 },
    { name: "Referral", count: 3 },
  ],
  recentLeads: [
    { id: "r1", name: "Marcus Bell", office: "Downtown", source: "Facebook Ads", when: "18 min ago", status: "New" },
    { id: "r2", name: "Aisha Grant", office: "Westside", source: "Google Ads", when: "2 hrs ago", status: "Booked" },
    { id: "r3", name: "Tom Whitaker", office: "Northgate", source: "Website form", when: "5 hrs ago", status: "Contacted" },
    { id: "r4", name: "Lucia Romero", office: "Downtown", source: "Instagram", when: "Yesterday", status: "No answer" },
    { id: "r5", name: "Ben Carter", office: "Westside", source: "Referral", when: "Yesterday", status: "Booked" },
  ],
  news: [
    { id: "n1", title: "Holiday whitening campaign goes live Dec 8", meta: "Campaign · Today", tone: "primary" },
    { id: "n2", title: "Your November lead report is ready", meta: "Report · Yesterday", tone: "info" },
    { id: "n3", title: "New: connect your Google Business Profile", meta: "Service update · Nov 26", tone: "teal" },
  ],
  membership: {
    plan: "Growth CRM",
    note: "Care plan included until Mar 2027 · Social media & graphics active",
    usageLabel: "Social posts this month",
    used: 9,
    allowance: 12,
  },
};
