import type { AutomationsData, EmailCampaignsData, MessagesData } from "../types";

// The CRM Server has no campaigns, conversations or automations endpoints yet,
// so these screens start empty. The automation templates are starting points,
// not records.

export const emptyEmailCampaigns: EmailCampaignsData = {
  kpis: [
    { label: "Emails sent", value: "0", delta: "—", sub: "last 30 days", icon: "send", tone: "primary" },
    { label: "Open rate", value: "—", delta: "—", sub: "no campaigns sent yet", icon: "eye", tone: "info" },
    { label: "Click rate", value: "—", delta: "—", sub: "no campaigns sent yet", icon: "trendUp", tone: "success" },
    { label: "Unsubscribes", value: "—", delta: "—", sub: "no campaigns sent yet", icon: "logOut", tone: "neutral" },
  ],
  latest: { name: "No campaigns sent yet", sentOn: "", funnel: [] },
  campaigns: [],
};

export const emptyMessages: MessagesData = {
  kpis: [
    { label: "Messages sent", value: "0", delta: "—", sub: "last 30 days", icon: "message", tone: "primary" },
    { label: "Avg. reply time", value: "—", delta: "—", sub: "no replies yet", icon: "clock", tone: "info" },
    { label: "Delivery rate", value: "—", delta: "—", sub: "SMS", icon: "checkDouble", tone: "success" },
    { label: "Opt-outs", value: "0", delta: "—", sub: "of recipients", icon: "logOut", tone: "neutral" },
  ],
  conversations: [],
};

export const emptyAutomations: AutomationsData = {
  kpis: [
    { label: "Active workflows", value: "0", delta: "—", sub: "running", icon: "zap", tone: "primary" },
    { label: "Contacts enrolled", value: "0", delta: "—", sub: "last 30 days", icon: "users", tone: "info" },
    { label: "Actions run", value: "0", delta: "—", sub: "last 30 days", icon: "refresh", tone: "violet" },
    { label: "Time saved", value: "—", delta: "—", sub: "this month", icon: "clock", tone: "success" },
  ],
  automations: [],
  templates: [
    { name: "Birthday message", description: "Send a personal note on a contact’s birthday", icon: "star", tone: "pink" },
    { name: "Session reminder", description: "SMS 24 hours before every session", icon: "bell", tone: "info" },
    { name: "Review request", description: "Ask for a testimonial after program completion", icon: "award", tone: "amber" },
    { name: "Lead assignment", description: "Round-robin new leads to coaches", icon: "users", tone: "teal" },
  ],
};
