import type { AutomationTemplate, EmailCampaignsData, MessagesData } from "../types";

// The CRM Server has no campaigns or conversations endpoints yet, so these
// screens start empty. The automation templates are starting points, not records.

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

// Starting points for the New automation popup. Each runs when a form is submitted.
export const automationTemplates: AutomationTemplate[] = [
  {
    name: "New lead follow-up",
    description: "Tag the lead and add a call task for tomorrow",
    icon: "phone",
    tone: "primary",
    input: {
      name: "New lead follow-up",
      description: "Every new form lead gets a call within a day.",
      formId: null,
      active: true,
      actions: [
        { kind: "add_tag", text: "New lead", userId: null, days: 0 },
        { kind: "create_task", text: "Call {name}", userId: null, days: 1 },
      ],
    },
  },
  {
    name: "Tell me about sign-ups",
    description: "Send a notice the moment someone submits",
    icon: "bell",
    tone: "info",
    input: {
      name: "Tell me about sign-ups",
      description: "",
      formId: null,
      active: true,
      actions: [{ kind: "notify", text: "{name} ({email}) just filled in {form}.", userId: null, days: 0 }],
    },
  },
  {
    name: "Tag by form",
    description: "Label contacts with the form they came from",
    icon: "tag",
    tone: "amber",
    input: {
      name: "Tag by form",
      description: "",
      formId: null,
      active: true,
      actions: [{ kind: "add_tag", text: "{form}", userId: null, days: 0 }],
    },
  },
  {
    name: "Consultation hand-off",
    description: "Assign a coach and remind them in two days",
    icon: "users",
    tone: "teal",
    input: {
      name: "Consultation hand-off",
      description: "",
      formId: null,
      active: true,
      actions: [
        { kind: "create_task", text: "Book a consultation with {name}", userId: null, days: 2 },
        { kind: "notify", text: "", userId: null, days: 0 },
      ],
    },
  },
];
