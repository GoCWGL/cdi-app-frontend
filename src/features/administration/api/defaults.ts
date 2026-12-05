import type { IntegrationsData, WorkspaceSettingsData } from "../types";

// Starting values until the CRM Server stores integrations and workspace
// settings. Nothing here is a record: every integration starts disconnected.

export const integrationCatalog: IntegrationsData["integrations"] = [
  { id: "gcal", name: "Google Calendar", mark: "G", tone: "info", category: "Calendar", description: "Two-way sync for events, sessions and booking links.", connected: false },
  { id: "outlook", name: "Microsoft Outlook", mark: "O", tone: "ocean", category: "Calendar", description: "Calendar and email for teams on Microsoft 365.", connected: false },
  { id: "twilio", name: "Twilio", mark: "T", tone: "danger", category: "Communication", description: "Send and receive SMS from your practice numbers.", connected: false },
  { id: "gmail", name: "Gmail", mark: "M", tone: "orange", category: "Communication", description: "Log client emails on the contact timeline.", connected: false },
  { id: "zoom", name: "Zoom", mark: "Z", tone: "sky", category: "Communication", description: "Add video links to meetings automatically.", connected: false },
  { id: "stripe", name: "Stripe", mark: "S", tone: "violet", category: "Payments", description: "Card and ACH payments for invoices.", connected: false },
  { id: "quickbooks", name: "QuickBooks", mark: "Q", tone: "green", category: "Payments", description: "Push paid invoices to your accounting.", connected: false },
  { id: "mailchimp", name: "Mailchimp", mark: "M", tone: "amber", category: "Marketing", description: "Sync audiences for newsletters.", connected: false },
  { id: "facebook", name: "Facebook Lead Ads", mark: "f", tone: "indigo", category: "Marketing", description: "Bring ad leads straight into a client’s portal.", connected: false },
  { id: "canva", name: "Canva", mark: "C", tone: "teal", category: "Marketing", description: "Design brochures and flyers from your brand kit.", connected: false },
  { id: "gdrive", name: "Google Drive", mark: "D", tone: "green", category: "Productivity", description: "Attach files to clients and documents.", connected: false },
  { id: "zapier", name: "Zapier", mark: "Z", tone: "orange", category: "Productivity", description: "Connect to thousands of other apps.", connected: false },
];

export const workspaceSettingsDefaults: WorkspaceSettingsData = {
  general: {
    name: "Champion Dentists & Doctors",
    legalName: "",
    supportEmail: "support@championdentists.com",
    phone: "",
    timeZone: "Pacific Time (US & Canada)",
    currency: "USD — US dollar",
    timeZones: ["Pacific Time (US & Canada)", "Mountain Time (US & Canada)", "Central Time (US & Canada)", "Eastern Time (US & Canada)"],
    currencies: ["USD — US dollar", "CAD — Canadian dollar", "PHP — Philippine peso"],
  },
  brand: { colors: ["#c83f24", "#ee4b3a", "#0f766e", "#4f46e5", "#0369a1", "#be185d"], selected: "#c83f24" },
  notifications: [
    { key: "leadImported", label: "Lead import finished", description: "Email me a summary when a lead import completes.", enabled: true },
    { key: "invoiceOverdue", label: "Overdue invoices", description: "Daily digest of invoices past their due date.", enabled: true },
    { key: "clientAtRisk", label: "Practice at risk", description: "Alert when a practice falls behind its lead goal.", enabled: true },
    { key: "weeklyReport", label: "Weekly report", description: "Monday summary of events, partners and leads.", enabled: false },
  ],
  security: [
    { key: "require2fa", label: "Require two-step verification", description: "Every team member must set it up to sign in.", enabled: false },
    { key: "portal2fa", label: "Two-step verification for client portals", description: "Recommended: protects patient lead data.", enabled: true },
    { key: "sessionTimeout", label: "Sign out after 8 hours idle", description: "Applies to the admin portal.", enabled: true },
  ],
  plan: { name: "Agency", renews: "—", seats: "—", storage: "—" },
};
