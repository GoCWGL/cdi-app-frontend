import type { DashboardData } from "../types";

// Widgets the CRM Server has no data for yet (sessions, activity) start empty.
// The KPIs, revenue chart, pipeline and tasks are computed in get-dashboard.ts
// from the pages they summarise.

export const dashboardDefaults: Pick<DashboardData, "sessions" | "activity" | "quickActions"> = {
  sessions: [],
  activity: [],
  quickActions: [
    { label: "Add lead", icon: "plus" },
    { label: "Book session", icon: "calendar" },
    { label: "Create invoice", icon: "receiptShort" },
    { label: "Send campaign", icon: "mail" },
    { label: "New automation", icon: "zap" },
  ],
};
