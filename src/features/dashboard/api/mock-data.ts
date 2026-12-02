import type { DashboardData } from "../types";

// Sample widgets not yet backed by another page. The KPIs, revenue chart and
// pipeline are computed in get-dashboard.ts from the pages they summarise.

export const mockDashboard: Pick<DashboardData, "sessions" | "tasks" | "activity" | "quickActions"> = {
  sessions: [
    { id: "s1", time: "9:30", day: "Today", title: "Leadership coaching · Session 6", who: "Maya Chen · Brightline Labs", type: "Video" },
    { id: "s2", time: "11:00", day: "Today", title: "Discovery call", who: "Jordan Ellis · New lead", type: "Call" },
    { id: "s3", time: "2:15", day: "Today", title: "Quarterly strategy review", who: "Northpeak Consulting", type: "In person" },
    { id: "s4", time: "10:00", day: "Fri", title: "Onboarding kickoff", who: "Priya Nair · Growth Accelerator", type: "Video" },
  ],
  tasks: [
    { id: "t1", title: "Send proposal to Northpeak Consulting", due: "Due today", priority: "High", done: false },
    { id: "t2", title: "Follow up with 3 new webinar leads", due: "Due today", priority: "Medium", done: false },
    { id: "t3", title: "Review Maya’s intake form", due: "Completed", priority: "Low", done: true },
    { id: "t4", title: "Prepare session notes for Priya", due: "Due tomorrow", priority: "Medium", done: false },
    { id: "t5", title: "Chase invoice INV-1042 ($1,800)", due: "Overdue 2 days", priority: "High", done: false },
  ],
  activity: [
    { id: "a1", who: "Jordan Ellis", what: "booked a discovery call from the website form", when: "12 min ago", tone: "violet" },
    { id: "a2", who: "Northpeak Consulting", what: "deal moved to Negotiation · $8,500", when: "1 hr ago", tone: "primary" },
    { id: "a3", who: "Priya Nair", what: "paid invoice INV-1039 · $3,200", when: "3 hrs ago", tone: "success" },
    { id: "a4", who: "Automation", what: "“Welcome sequence” sent to 4 new clients", when: "Yesterday", tone: "info" },
    { id: "a5", who: "Sam Okafor", what: "completed onboarding checklist", when: "Yesterday", tone: "teal" },
  ],
  quickActions: [
    { label: "Add lead", icon: "plus" },
    { label: "Book session", icon: "calendar" },
    { label: "Create invoice", icon: "receiptShort" },
    { label: "Send campaign", icon: "mail" },
    { label: "New automation", icon: "zap" },
  ],
};
