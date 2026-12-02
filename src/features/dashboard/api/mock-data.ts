import type { DashboardData, Kpi } from "../types";

// Sample data from the design. Remove once the API is wired up.

const kpiMeta: Pick<Kpi, "icon" | "tone">[] = [
  { icon: "target", tone: "info" },
  { icon: "userPlus", tone: "violet" },
  { icon: "briefcase", tone: "success" },
  { icon: "dollar", tone: "primary" },
  { icon: "receipt", tone: "warning" },
  { icon: "trendUp", tone: "teal" },
];

const kpiSet = (rows: [string, string, string, string][]): Kpi[] =>
  rows.map(([label, value, delta, sub], i) => ({ label, value, delta, sub, ...kpiMeta[i] }));

export const mockDashboard: DashboardData = {
  dateLabel: "Thursday, November 26",
  kpis: {
    "7d": kpiSet([
      ["Total leads", "62", "+8%", "vs last week"],
      ["New contacts", "17", "+3", "this week"],
      ["Active clients", "37", "+2", "this week"],
      ["Revenue", "$11,900", "+5%", "vs last week"],
      ["Outstanding", "$6,400", "5 invoices", "due"],
      ["Conversion", "17.9%", "-0.6 pts", "vs last week"],
    ]),
    "30d": kpiSet([
      ["Total leads", "248", "+12%", "vs last month"],
      ["New contacts", "64", "+9", "this month"],
      ["Active clients", "37", "+4", "this month"],
      ["Revenue", "$48,250", "+9.4%", "vs last month"],
      ["Outstanding", "$6,400", "5 invoices", "due"],
      ["Conversion", "18.4%", "+1.2 pts", "vs last month"],
    ]),
    "90d": kpiSet([
      ["Total leads", "702", "+21%", "vs prior 90d"],
      ["New contacts", "181", "+26", "this quarter"],
      ["Active clients", "37", "+9", "this quarter"],
      ["Revenue", "$134,250", "+14%", "vs prior 90d"],
      ["Outstanding", "$6,400", "5 invoices", "due"],
      ["Conversion", "17.6%", "+2.0 pts", "vs prior 90d"],
    ]),
  },
  revenue: [
    ["Dec", 28000],
    ["Jan", 31000],
    ["Feb", 30000],
    ["Mar", 34000],
    ["Apr", 36000],
    ["May", 33000],
    ["Jun", 38000],
    ["Jul", 41000],
    ["Aug", 40000],
    ["Sep", 44000],
    ["Oct", 46000],
    ["Nov", 48250],
  ].map(([month, amount]) => ({ month: month as string, amount: amount as number })),
  revenueSummary: { total: "$48,250", change: "+9.4% vs October" },
  pipeline: {
    name: "Coaching Sales",
    openDeals: 46,
    conversion: "18.4%",
    stages: [
      { name: "New inquiry", count: 18, value: 42000 },
      { name: "Discovery call", count: 11, value: 35500 },
      { name: "Proposal sent", count: 7, value: 28000 },
      { name: "Negotiation", count: 4, value: 19500 },
      { name: "Won this month", count: 6, value: 24750, isWon: true },
    ],
  },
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
