import type { CalendarData, DocumentsData, FormsData, TasksData, WebsiteData, CrmTag } from "../types";

// Sample data that matches the dashboard. Remove once the API is wired up.

export const mockTasks: TasksData = {
  kpis: [
    { label: "Open tasks", value: "14", delta: "+3", sub: "since Monday", icon: "checkSquare", tone: "primary" },
    { label: "Due today", value: "2", delta: "Today", sub: "on your plate", icon: "clock", tone: "info" },
    { label: "Overdue", value: "1", delta: "-2", sub: "vs last week", icon: "alert", tone: "danger" },
    { label: "Completed", value: "23", delta: "+18%", sub: "last 7 days", icon: "checkCircle", tone: "success" },
  ],
  tasks: [
    { id: "t1", title: "Send proposal to Northpeak Consulting", relatedTo: "Northpeak Consulting · Deal", assignee: "Alex Morgan", due: "Today", dueState: "today", priority: "High", status: "In progress", mine: true },
    { id: "t2", title: "Follow up with 3 new webinar leads", relatedTo: "Webinar · Nov 24", assignee: "Alex Morgan", due: "Today", dueState: "today", priority: "Medium", status: "To do", mine: true },
    { id: "t5", title: "Chase invoice INV-1042 ($1,800)", relatedTo: "Leo Martins · Invoice", assignee: "Jamie Lee", due: "2 days ago", dueState: "overdue", priority: "High", status: "To do", mine: false },
    { id: "t4", title: "Prepare session notes for Priya", relatedTo: "Priya Nair · Session", assignee: "Alex Morgan", due: "Tomorrow", dueState: "upcoming", priority: "Medium", status: "To do", mine: true },
    { id: "t6", title: "Send intake form reminder to Jordan Hale", relatedTo: "Harbor Family Law · Onboarding", assignee: "Jamie Lee", due: "Tomorrow", dueState: "upcoming", priority: "High", status: "Waiting", mine: false },
    { id: "t7", title: "Record Module 2 of Founder Track", relatedTo: "Founder Track · Course", assignee: "Alex Morgan", due: "Dec 3", dueState: "upcoming", priority: "Low", status: "In progress", mine: true },
    { id: "t8", title: "Draft December newsletter", relatedTo: "Email campaign", assignee: "Riley Park", due: "Dec 4", dueState: "upcoming", priority: "Medium", status: "To do", mine: false },
    { id: "t9", title: "Book Q1 strategy review with Northpeak", relatedTo: "Northpeak Consulting · Client", assignee: "Alex Morgan", due: "Dec 8", dueState: "upcoming", priority: "Low", status: "Waiting", mine: true },
    { id: "t3", title: "Review Maya’s intake form", relatedTo: "Maya Chen · Client", assignee: "Alex Morgan", due: "Done Nov 24", dueState: "none", priority: "Low", status: "Done", mine: true },
    { id: "t10", title: "Update welcome sequence copy", relatedTo: "Automation", assignee: "Riley Park", due: "Done Nov 23", dueState: "none", priority: "Medium", status: "Done", mine: false },
  ],
};

export const mockCalendar: CalendarData = {
  weekStart: "2026-11-23",
  todayIndex: 3,
  events: [
    { id: "e1", title: "Leadership coaching · S5", who: "Maya Chen", kind: "Session", day: 0, start: 9.5, end: 10.5, location: "Zoom" },
    { id: "e2", title: "Team stand-up", who: "Internal", kind: "Internal", day: 0, start: 13, end: 13.5, location: "Office" },
    { id: "e3", title: "Discovery call", who: "Ava Thompson", kind: "Discovery call", day: 1, start: 11, end: 11.5, location: "Phone" },
    { id: "e4", title: "Founder coaching · S8", who: "Leo Martins", kind: "Session", day: 1, start: 15, end: 16, location: "Zoom" },
    { id: "e5", title: "Goal-setting workshop", who: "8 attendees", kind: "Workshop", day: 2, start: 10, end: 12, location: "Studio" },
    { id: "e6", title: "Executive coaching · S11", who: "Aisha Bello", kind: "Session", day: 2, start: 14, end: 15, location: "Zoom" },
    { id: "e7", title: "Leadership coaching · S6", who: "Maya Chen · Brightline Labs", kind: "Session", day: 3, start: 9.5, end: 10.5, location: "Zoom" },
    { id: "e8", title: "Discovery call", who: "Jordan Ellis · New lead", kind: "Discovery call", day: 3, start: 11, end: 11.5, location: "Phone" },
    { id: "e9", title: "Quarterly strategy review", who: "Northpeak Consulting", kind: "Session", day: 3, start: 14.25, end: 15.75, location: "Northpeak HQ" },
    { id: "e10", title: "Onboarding kickoff", who: "Priya Nair · Growth Accelerator", kind: "Session", day: 4, start: 10, end: 11, location: "Zoom" },
    { id: "e11", title: "Content planning", who: "Internal", kind: "Internal", day: 4, start: 14, end: 15, location: "Office" },
  ],
  bookingLinks: [
    { name: "Discovery call", duration: "30 min", booked: 9, tone: "violet" },
    { name: "Coaching session", duration: "60 min", booked: 24, tone: "primary" },
    { name: "Strategy review", duration: "90 min", booked: 3, tone: "teal" },
  ],
};

export const mockForms: FormsData = {
  kpis: [
    { label: "Live forms", value: "5", delta: "+1", sub: "this month", icon: "clipboard", tone: "primary" },
    { label: "Submissions", value: "184", delta: "+22%", sub: "last 30 days", icon: "send", tone: "info" },
    { label: "Avg. conversion", value: "14.2%", delta: "+1.8 pts", sub: "views → submits", icon: "trendUp", tone: "success" },
    { label: "Form views", value: "1,296", delta: "+9%", sub: "last 30 days", icon: "eye", tone: "violet" },
  ],
  forms: [
    { id: "f1", name: "Book a discovery call", purpose: "Lead capture", status: "Live", views: 512, submissions: 86, lastSubmission: "12 min ago", placedOn: "Home page" },
    { id: "f2", name: "New client intake", purpose: "Onboarding", status: "Live", views: 41, submissions: 32, lastSubmission: "3 days ago", placedOn: "Client portal" },
    { id: "f3", name: "Webinar registration", purpose: "Event", status: "Live", views: 388, submissions: 47, lastSubmission: "Yesterday", placedOn: "Webinar landing page" },
    { id: "f4", name: "Session feedback", purpose: "Survey", status: "Live", views: 96, submissions: 15, lastSubmission: "Today", placedOn: "Post-session email" },
    { id: "f5", name: "Founder Track waitlist", purpose: "Lead capture", status: "Live", views: 259, submissions: 4, lastSubmission: "4 days ago", placedOn: "Course sales page" },
    { id: "f6", name: "Annual check-in survey", purpose: "Survey", status: "Draft", views: 0, submissions: 0, lastSubmission: "—", placedOn: "Not placed" },
  ],
  submissions: [
    { id: "s1", who: "Jordan Ellis", form: "Book a discovery call", when: "12 min ago" },
    { id: "s2", who: "Maya Chen", form: "Session feedback", when: "1 hr ago" },
    { id: "s3", who: "Chris Avery", form: "Webinar registration", when: "Yesterday" },
    { id: "s4", who: "Nina Patel", form: "Book a discovery call", when: "Yesterday" },
    { id: "s5", who: "Sam Okafor", form: "New client intake", when: "3 days ago" },
  ],
};

export const mockWebsite: WebsiteData = {
  domain: "summitcoaching.co",
  status: "Published",
  visits: [
    { label: "Oct 5", value: 1820 },
    { label: "Oct 12", value: 2040 },
    { label: "Oct 19", value: 1960 },
    { label: "Oct 26", value: 2310 },
    { label: "Nov 2", value: 2280 },
    { label: "Nov 9", value: 2650 },
    { label: "Nov 16", value: 2590 },
    { label: "Nov 23", value: 2870 },
  ],
  kpis: [
    { label: "Visitors", value: "10,390", delta: "+14%", sub: "last 30 days", icon: "eye", tone: "info" },
    { label: "Leads from site", value: "137", delta: "+11%", sub: "last 30 days", icon: "userPlus", tone: "primary" },
    { label: "Site conversion", value: "1.3%", delta: "+0.2 pts", sub: "visitors → leads", icon: "trendUp", tone: "success" },
    { label: "Published pages", value: "7", delta: "2 drafts", sub: "in progress", icon: "globe", tone: "violet" },
  ],
  pages: [
    { id: "p1", title: "Home", path: "/", kind: "Website", status: "Published", visits: 4820, conversion: "1.8%", updated: "Nov 20" },
    { id: "p2", title: "Coaching programs", path: "/programs", kind: "Website", status: "Published", visits: 1940, conversion: "2.4%", updated: "Nov 14" },
    { id: "p3", title: "About Alex", path: "/about", kind: "Website", status: "Published", visits: 1210, conversion: "0.6%", updated: "Oct 30" },
    { id: "p4", title: "Free leadership webinar", path: "/webinar", kind: "Landing page", status: "Published", visits: 1630, conversion: "12.1%", updated: "Nov 18" },
    { id: "p5", title: "Founder Track course", path: "/founder-track", kind: "Sales page", status: "Published", visits: 520, conversion: "3.5%", updated: "Nov 22" },
    { id: "p6", title: "Book a call", path: "/book", kind: "Landing page", status: "Published", visits: 980, conversion: "8.8%", updated: "Nov 2" },
    { id: "p7", title: "Testimonials", path: "/stories", kind: "Website", status: "Published", visits: 640, conversion: "0.9%", updated: "Oct 12" },
    { id: "p8", title: "Corporate team coaching", path: "/teams", kind: "Sales page", status: "Draft", visits: 0, conversion: "—", updated: "Nov 25" },
    { id: "p9", title: "January workshop", path: "/workshop-jan", kind: "Landing page", status: "Draft", visits: 0, conversion: "—", updated: "Nov 24" },
  ],
  seo: [
    { label: "SSL certificate active", ok: true },
    { label: "Sitemap submitted", ok: true },
    { label: "Meta descriptions on all pages", ok: false },
    { label: "Mobile friendly", ok: true },
    { label: "Images have alt text", ok: false },
  ],
};

export const mockDocuments: DocumentsData = {
  kpis: [
    { label: "Awaiting signature", value: "3", delta: "Oldest", sub: "sent Nov 19", icon: "edit", tone: "warning" },
    { label: "Signed this month", value: "11", delta: "+4", sub: "vs last month", icon: "checkCircle", tone: "success" },
    { label: "Avg. time to sign", value: "1.6 days", delta: "-0.4 days", sub: "vs last month", icon: "clock", tone: "info" },
    { label: "Templates", value: "8", delta: "Ready", sub: "to reuse", icon: "copy", tone: "violet" },
  ],
  // Each document carries the client id it belongs to; the client name is looked up from the client list.
  documents: [
    { id: "d1", name: "Service agreement — Community Growth Plus", kind: "Agreement", clientId: "lakeview-dental", client: "", status: "Signed", owner: "Alex Morgan", updated: "Mar 2" },
    { id: "d2", name: "Proposal — Q1 outreach plan", kind: "Proposal", clientId: "northpeak-physio", client: "", status: "Awaiting signature", owner: "Alex Morgan", updated: "Today" },
    { id: "d3", name: "Service agreement — Community Growth", kind: "Agreement", clientId: "harbor-family-law", client: "", status: "Awaiting signature", owner: "Jamie Lee", updated: "Nov 21" },
    { id: "d4", name: "Practice intake questionnaire", kind: "Intake", clientId: "riverside-chiro", client: "", status: "Signed", owner: "Alex Morgan", updated: "Nov 20" },
    { id: "d5", name: "Proposal — contract renewal", kind: "Proposal", clientId: "summit-smiles", client: "", status: "Viewed", owner: "Jamie Lee", updated: "Nov 18" },
    { id: "d6", name: "Cancellation & refund policy", kind: "Policy", clientId: "all", client: "", status: "Signed", owner: "Riley Park", updated: "Nov 2" },
    { id: "d7", name: "Event terms — January", kind: "Template", clientId: null, client: "", status: "Draft", owner: "Riley Park", updated: "Nov 25" },
    { id: "d8", name: "Health fair booth agreement — Dec 6", kind: "Agreement", clientId: "brightwater-pediatrics", client: "", status: "Awaiting signature", owner: "Alex Morgan", updated: "Nov 26" },
    { id: "d9", name: "Practice intake questionnaire", kind: "Intake", clientId: "lakeview-dental", client: "", status: "Signed", owner: "Alex Morgan", updated: "Feb 24" },
    { id: "d10", name: "Service agreement — Community Growth", kind: "Agreement", clientId: "northpeak-physio", client: "", status: "Signed", owner: "Jamie Lee", updated: "Jun 1" },
  ],
  templates: [
    { name: "Service agreement", uses: 18 },
    { name: "Outreach proposal", uses: 12 },
    { name: "Practice intake questionnaire", uses: 9 },
    { name: "Event booth agreement", uses: 7 },
  ],
};

/** Tag catalog. Contact counts are filled in from Contacts. */
export const mockTagCatalog: Omit<CrmTag, "contacts" | "sample">[] = [
  { id: "tag-leadership", name: "Leadership", description: "Executives in leadership coaching", tone: "indigo", createdBy: "Alex Rivera", updated: "Nov 18" },
  { id: "tag-accelerator", name: "Accelerator", description: "Enrolled in the growth accelerator", tone: "primary", createdBy: "Jamie Lee", updated: "Nov 12" },
  { id: "tag-mastermind", name: "Mastermind", description: "Members of the monthly mastermind group", tone: "violet", createdBy: "Jamie Lee", updated: "Oct 29" },
  { id: "tag-retainer", name: "Retainer", description: "On a monthly retainer or pitched one", tone: "teal", createdBy: "Alex Rivera", updated: "Oct 21" },
  { id: "tag-team-coaching", name: "Team coaching", description: "Interested in coaching for a whole team", tone: "sky", createdBy: "Taylor Morgan", updated: "Oct 14" },
  { id: "tag-strategy", name: "Strategy", description: "Strategy sessions and planning days", tone: "amber", createdBy: "Jamie Lee", updated: "Sep 30" },
  { id: "tag-webinar", name: "Webinar", description: "Signed up through a webinar", tone: "info", createdBy: "Automation", updated: "Dec 2" },
  { id: "tag-course", name: "Course", description: "Bought a self-paced course", tone: "green", createdBy: "Automation", updated: "Nov 30" },
  { id: "tag-vip", name: "VIP", description: "Priority contacts for personal follow-up", tone: "pink", createdBy: "Alex Rivera", updated: "Aug 4" },
];
