import type { IntegrationsData, PermissionAction, RolesData, TeamData, WorkspaceSettingsData } from "../types";

// Sample data for the Champion admin team. Remove once the API is wired up.

export const mockTeam: TeamData = {
  seats: { used: 6, total: 10 },
  members: [
    { id: "u1", name: "Taylor Brooks", email: "taylor@championdentists.com", title: "Founder", role: "Owner", status: "Active", clients: 6, lastActive: "Now", twoFactor: true },
    { id: "u2", name: "Alex Morgan", email: "alex@championdentists.com", title: "Senior outreach manager", role: "Outreach manager", status: "Active", clients: 3, lastActive: "12 min ago", twoFactor: true },
    { id: "u3", name: "Jamie Lee", email: "jamie@championdentists.com", title: "Outreach manager", role: "Outreach manager", status: "Active", clients: 3, lastActive: "1 hr ago", twoFactor: true },
    { id: "u4", name: "Riley Park", email: "riley@championdentists.com", title: "Marketing coordinator", role: "Coordinator", status: "Active", clients: 6, lastActive: "Yesterday", twoFactor: false },
    { id: "u5", name: "Dana Whitfield", email: "dana.w@championdentists.com", title: "Bookkeeper", role: "Billing", status: "Active", clients: 0, lastActive: "Mon", twoFactor: true },
    { id: "u6", name: "Marcus Tran", email: "marcus@championdentists.com", title: "Community liaison", role: "Coordinator", status: "Invited", clients: 0, lastActive: "Invite sent Nov 30", twoFactor: false },
  ],
};

const all: PermissionAction[] = ["view", "create", "edit", "delete"];
const write: PermissionAction[] = ["view", "create", "edit"];
const read: PermissionAction[] = ["view"];

export const mockRoles: RolesData = {
  modules: [
    { id: "clients", label: "Clients & portals", icon: "briefcase" },
    { id: "leads", label: "Leads & lead imports", icon: "userPlus" },
    { id: "contacts", label: "Contacts", icon: "users" },
    { id: "ops", label: "Tasks, calendar & documents", icon: "checkSquare" },
    { id: "marketing", label: "Campaigns & automations", icon: "zap" },
    { id: "finance", label: "Invoices & payments", icon: "receipt" },
    { id: "team", label: "Team & settings", icon: "sliders" },
  ],
  roles: [
    { name: "Owner", description: "Full access, including billing and deleting the workspace.", tone: "primary", locked: true, grants: { clients: all, leads: all, contacts: all, ops: all, marketing: all, finance: all, team: all } },
    { name: "Admin", description: "Runs the workspace day to day. Can’t delete it or change the plan.", tone: "violet", grants: { clients: all, leads: all, contacts: all, ops: all, marketing: all, finance: write, team: write } },
    { name: "Outreach manager", description: "Manages assigned practices, events, referral partners and lead imports.", tone: "info", grants: { clients: write, leads: all, contacts: write, ops: write, marketing: read, finance: [], team: [] } },
    { name: "Coordinator", description: "Prepares marketing assets, events and campaigns.", tone: "teal", grants: { clients: read, leads: read, contacts: write, ops: write, marketing: write, finance: [], team: [] } },
    { name: "Billing", description: "Invoices, payments and products only.", tone: "amber", grants: { clients: read, leads: [], contacts: [], ops: [], marketing: [], finance: all, team: [] } },
  ],
  memberCounts: { Owner: 1, Admin: 0, "Outreach manager": 2, Coordinator: 2, Billing: 1 },
};

export const mockIntegrations: IntegrationsData = {
  integrations: [
    { id: "gcal", name: "Google Calendar", mark: "G", tone: "info", category: "Calendar", description: "Two-way sync for events, sessions and booking links.", connected: true, detail: "Syncing 3 calendars" },
    { id: "outlook", name: "Microsoft Outlook", mark: "O", tone: "ocean", category: "Calendar", description: "Calendar and email for teams on Microsoft 365.", connected: false },
    { id: "twilio", name: "Twilio", mark: "T", tone: "danger", category: "Communication", description: "Send and receive SMS from your practice numbers.", connected: true, detail: "2 numbers active" },
    { id: "gmail", name: "Gmail", mark: "M", tone: "orange", category: "Communication", description: "Log client emails on the contact timeline.", connected: true, detail: "4 inboxes" },
    { id: "zoom", name: "Zoom", mark: "Z", tone: "sky", category: "Communication", description: "Add video links to meetings automatically.", connected: false },
    { id: "stripe", name: "Stripe", mark: "S", tone: "violet", category: "Payments", description: "Card and ACH payments for invoices.", connected: true, detail: "Payouts to ••• 3021" },
    { id: "quickbooks", name: "QuickBooks", mark: "Q", tone: "green", category: "Payments", description: "Push paid invoices to your accounting.", connected: false },
    { id: "mailchimp", name: "Mailchimp", mark: "M", tone: "amber", category: "Marketing", description: "Sync audiences for newsletters.", connected: false },
    { id: "facebook", name: "Facebook Lead Ads", mark: "f", tone: "indigo", category: "Marketing", description: "Bring ad leads straight into a client’s portal.", connected: true, detail: "2 pages" },
    { id: "canva", name: "Canva", mark: "C", tone: "teal", category: "Marketing", description: "Design brochures and flyers from your brand kit.", connected: false },
    { id: "gdrive", name: "Google Drive", mark: "D", tone: "green", category: "Productivity", description: "Attach files to clients and documents.", connected: true, detail: "Shared drive linked" },
    { id: "zapier", name: "Zapier", mark: "Z", tone: "orange", category: "Productivity", description: "Connect to thousands of other apps.", connected: false },
  ],
};

export const mockWorkspaceSettings: WorkspaceSettingsData = {
  general: {
    name: "Champion Dentists & Doctors",
    legalName: "Champion Dentists & Doctors LLC",
    supportEmail: "support@championdentists.com",
    phone: "(503) 555-0190",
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
  plan: { name: "Agency", renews: "Renews Jan 1, 2027", seats: "6 of 10 seats", storage: "18.4 of 50 GB" },
};
