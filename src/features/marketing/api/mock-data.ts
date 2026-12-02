import type { AutomationsData, EmailCampaignsData, FlowStep, MessagesData } from "../types";

// Sample data that matches the dashboard. Remove once the API is wired up.

export const mockEmailCampaigns: EmailCampaignsData = {
  kpis: [
    { label: "Emails sent", value: "4,812", delta: "+16%", sub: "last 30 days", icon: "send", tone: "primary" },
    { label: "Open rate", value: "46.3%", delta: "+3.1 pts", sub: "industry avg. 39%", icon: "eye", tone: "info" },
    { label: "Click rate", value: "6.8%", delta: "+0.9 pts", sub: "vs last month", icon: "trendUp", tone: "success" },
    { label: "Unsubscribes", value: "0.3%", delta: "-0.1 pts", sub: "vs last month", icon: "logOut", tone: "neutral" },
  ],
  latest: {
    name: "November newsletter: 3 habits of calm leaders",
    sentOn: "Sent Nov 20 to 1,240 contacts",
    funnel: [
      { label: "Delivered", value: 1228 },
      { label: "Opened", value: 602 },
      { label: "Clicked", value: 96 },
      { label: "Booked a call", value: 11 },
    ],
  },
  campaigns: [
    { id: "c1", name: "December newsletter", subject: "Your year-end leadership reset", status: "Draft", audience: "All subscribers", recipients: 1262, date: "—", openRate: null, clickRate: null },
    { id: "c2", name: "January workshop launch", subject: "8 seats: Goal-setting workshop", status: "Scheduled", audience: "Past workshop attendees", recipients: 318, date: "Dec 2, 9:00am", openRate: null, clickRate: null },
    { id: "c3", name: "Founder Track — early bird", subject: "Early-bird pricing ends Friday", status: "Sending", audience: "Founder Track waitlist", recipients: 214, date: "Today", openRate: 38.2, clickRate: 9.4 },
    { id: "c4", name: "November newsletter", subject: "3 habits of calm leaders", status: "Sent", audience: "All subscribers", recipients: 1240, date: "Nov 20", openRate: 49.0, clickRate: 7.8 },
    { id: "c5", name: "Webinar replay", subject: "Missed it? Watch the replay", status: "Sent", audience: "Webinar registrants", recipients: 388, date: "Nov 26", openRate: 57.5, clickRate: 14.2 },
    { id: "c6", name: "Webinar reminder", subject: "Starting in 1 hour", status: "Sent", audience: "Webinar registrants", recipients: 376, date: "Nov 24", openRate: 61.4, clickRate: 22.9 },
    { id: "c7", name: "Client success story: Aisha", subject: "How Aisha doubled her team's output", status: "Sent", audience: "Leads · not yet clients", recipients: 642, date: "Nov 12", openRate: 41.7, clickRate: 5.1 },
  ],
};

export const mockMessages: MessagesData = {
  kpis: [
    { label: "Messages sent", value: "1,126", delta: "+9%", sub: "last 30 days", icon: "message", tone: "primary" },
    { label: "Avg. reply time", value: "14 min", delta: "-6 min", sub: "vs last month", icon: "clock", tone: "info" },
    { label: "Delivery rate", value: "98.7%", delta: "+0.4 pts", sub: "SMS", icon: "checkDouble", tone: "success" },
    { label: "Opt-outs", value: "4", delta: "0.4%", sub: "of recipients", icon: "logOut", tone: "neutral" },
  ],
  conversations: [
    {
      id: "v1",
      name: "Jordan Ellis",
      phone: "+1 (555) 014-2290",
      tag: "New lead",
      unread: 2,
      preview: "Perfect, see you at 11!",
      time: "9:42am",
      messages: [
        { id: "m1", from: "us", text: "Hi Jordan, thanks for booking a discovery call with Summit Coaching! Reply C to confirm 11:00am today.", time: "8:15am", channel: "SMS" },
        { id: "m2", from: "them", text: "C", time: "9:40am", channel: "SMS" },
        { id: "m3", from: "us", text: "Confirmed ✅ Alex will call you on this number at 11:00am.", time: "9:41am", channel: "SMS" },
        { id: "m4", from: "them", text: "Perfect, see you at 11!", time: "9:42am", channel: "SMS" },
      ],
    },
    {
      id: "v2",
      name: "Maya Chen",
      phone: "+1 (555) 017-8841",
      tag: "Client",
      unread: 0,
      preview: "You: Here’s the 360° worksheet we discussed",
      time: "Yesterday",
      messages: [
        { id: "m1", from: "them", text: "Could you resend the feedback worksheet before Thursday?", time: "Yesterday 4:02pm", channel: "SMS" },
        { id: "m2", from: "us", text: "Here’s the 360° worksheet we discussed", time: "Yesterday 4:20pm", channel: "Email" },
      ],
    },
    {
      id: "v3",
      name: "Priya Nair",
      phone: "+1 (555) 019-3307",
      tag: "Onboarding",
      unread: 1,
      preview: "Is Friday’s kickoff on Zoom?",
      time: "Yesterday",
      messages: [
        { id: "m1", from: "us", text: "Welcome aboard, Priya! Your portal login is on its way by email.", time: "Mon 10:12am", channel: "SMS" },
        { id: "m2", from: "them", text: "Is Friday’s kickoff on Zoom?", time: "Yesterday 6:48pm", channel: "SMS" },
      ],
    },
    {
      id: "v4",
      name: "Leo Martins",
      phone: "+1 (555) 012-6654",
      tag: "Client",
      unread: 0,
      preview: "You: Friendly reminder about invoice INV-1042",
      time: "Mon",
      messages: [{ id: "m1", from: "us", text: "Friendly reminder about invoice INV-1042 ($1,800). You can pay securely from your portal.", time: "Mon 9:00am", channel: "SMS" }],
    },
    {
      id: "v5",
      name: "Chris Avery",
      phone: "+1 (555) 016-0473",
      tag: "Lead",
      unread: 0,
      preview: "Thanks, I’ll watch the replay tonight",
      time: "Sun",
      messages: [
        { id: "m1", from: "us", text: "Missed the webinar? The replay is live for 48 hours.", time: "Sun 10:00am", channel: "SMS" },
        { id: "m2", from: "them", text: "Thanks, I’ll watch the replay tonight", time: "Sun 11:31am", channel: "SMS" },
      ],
    },
  ],
};

const step = (label: string, icon: FlowStep["icon"], tone: FlowStep["tone"]): FlowStep => ({ label, icon, tone });

export const mockAutomations: AutomationsData = {
  kpis: [
    { label: "Active workflows", value: "6", delta: "+1", sub: "this month", icon: "zap", tone: "primary" },
    { label: "Contacts enrolled", value: "312", delta: "+24%", sub: "last 30 days", icon: "users", tone: "info" },
    { label: "Actions run", value: "2,148", delta: "+18%", sub: "last 30 days", icon: "refresh", tone: "violet" },
    { label: "Time saved", value: "~31 hrs", delta: "+6 hrs", sub: "this month", icon: "clock", tone: "success" },
  ],
  automations: [
    {
      id: "w1",
      name: "Welcome sequence",
      description: "Onboards every new client with portal access, intake form and a kickoff booking link.",
      trigger: step("Deal won", "award", "success"),
      steps: [step("Send welcome email", "mail", "info"), step("Wait 1 day", "clock", "neutral"), step("Send intake form", "clipboard", "teal"), step("Create kickoff task", "checkSquare", "primary")],
      active: true,
      enrolled: 41,
      completed: "92%",
      lastRun: "Yesterday",
    },
    {
      id: "w2",
      name: "Discovery call follow-up",
      description: "Confirms by SMS, then follows up with a proposal reminder if no deal is created.",
      trigger: step("Call booked", "calendar", "violet"),
      steps: [step("Send SMS confirmation", "message", "info"), step("Wait until call + 1 day", "clock", "neutral"), step("If no proposal: notify owner", "bell", "warning")],
      active: true,
      enrolled: 86,
      completed: "88%",
      lastRun: "12 min ago",
    },
    {
      id: "w3",
      name: "Invoice reminders",
      description: "Polite nudges 3 days before, on, and 2 days after the due date.",
      trigger: step("Invoice sent", "receipt", "primary"),
      steps: [step("Wait until due − 3 days", "clock", "neutral"), step("Send reminder email", "mail", "info"), step("If overdue: send SMS", "message", "danger")],
      active: true,
      enrolled: 23,
      completed: "96%",
      lastRun: "Mon",
    },
    {
      id: "w4",
      name: "Webinar nurture",
      description: "Reminders before the event, replay afterwards, then a call invite to engaged attendees.",
      trigger: step("Form: Webinar registration", "clipboard", "teal"),
      steps: [step("Send reminders", "mail", "info"), step("Send replay", "play", "violet"), step("If clicked: invite to call", "phone", "primary")],
      active: true,
      enrolled: 147,
      completed: "71%",
      lastRun: "Nov 26",
    },
    {
      id: "w5",
      name: "Re-engage quiet leads",
      description: "Wakes up leads with no activity for 60 days with a success story and an offer.",
      trigger: step("No activity 60 days", "clock", "warning"),
      steps: [step("Send success story", "mail", "info"), step("Wait 5 days", "clock", "neutral"), step("Add tag: Cold", "tag", "neutral")],
      active: false,
      enrolled: 15,
      completed: "60%",
      lastRun: "Oct 30",
    },
  ],
  templates: [
    { name: "Birthday message", description: "Send a personal note on a contact’s birthday", icon: "star", tone: "pink" },
    { name: "Session reminder", description: "SMS 24 hours before every session", icon: "bell", tone: "info" },
    { name: "Review request", description: "Ask for a testimonial after program completion", icon: "award", tone: "amber" },
    { name: "Lead assignment", description: "Round-robin new leads to coaches", icon: "users", tone: "teal" },
  ],
};
