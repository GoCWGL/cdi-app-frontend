import type { IconName } from "@/assets/icons/paths";
import { routes } from "@/config/routes";

export type SidebarItem = {
  label: string;
  icon: IconName;
  /** Omitted for modules that are not built yet. */
  href?: string;
  /** Locked on the Growth plan. */
  premium?: boolean;
  /** Heading shown above the first item of each section; items of a section stay together. */
  section?: string;
};

export type SidebarGroup = {
  id: string;
  short: string;
  label: string;
  icon: IconName;
  description: string;
  premium?: boolean;
  /** Heading on the main rail; groups of a category stay together. */
  category?: string;
  items: SidebarItem[];
};

/**
 * The main rail, in four categories: Overview, Clients (the practices we serve
 * and their results), Marketing (forms, posts, campaigns, automations, tasks,
 * documents and brand assets) and Billing (finance).
 */
export const sidebarGroups: SidebarGroup[] = [
  {
    id: "overview",
    short: "Dashboard",
    category: "Overview",
    label: "Dashboard",
    icon: "dashboard",
    description: "Your business at a glance",
    items: [{ label: "Dashboard", icon: "dashboard", href: routes.admin.dashboard }],
  },
  {
    id: "notifications",
    short: "Notifications",
    category: "Overview",
    label: "Notifications",
    icon: "bell",
    description: "Work teammates have assigned to you",
    items: [{ label: "Notifications", icon: "bell", href: routes.admin.notifications }],
  },
  {
    id: "clients",
    short: "Clients",
    category: "Clients",
    label: "Clients",
    icon: "briefcase",
    description: "Client accounts and their portals",
    items: [{ label: "Clients", icon: "briefcase", href: routes.admin.clients }],
  },
  {
    id: "client-progress",
    short: "Client Progress",
    category: "Clients",
    label: "Client Progress",
    icon: "trendUp",
    description: "Leads and results for each client",
    items: [{ label: "Client Progress", icon: "trendUp", href: routes.admin.clientProgress }],
  },
  {
    id: "contacts",
    short: "Contacts",
    category: "Clients",
    label: "Contacts",
    icon: "users",
    description: "People and relationships",
    items: [{ label: "Contacts", icon: "users", href: routes.admin.contacts }],
  },
  {
    id: "operations",
    short: "Operations",
    category: "Marketing",
    label: "Operations",
    icon: "zap",
    description: "Forms, posts, campaigns, automations, tasks and records",
    items: [
      { section: "Marketing", label: "Forms", icon: "clipboard", href: routes.admin.forms },
      { section: "Marketing", label: "Graphics Approval", icon: "palette", href: routes.admin.graphicsApproval },
      { section: "Marketing", label: "Email Campaigns", icon: "mail", href: routes.admin.emailCampaigns },
      { section: "Marketing", label: "Automations", icon: "zap", href: routes.admin.automations },
      { section: "Work", label: "Tasks", icon: "checkSquare", href: routes.admin.tasks },
      { section: "Work", label: "Calendar", icon: "calendar", href: routes.admin.calendar },
      { section: "Records", label: "Documents", icon: "file", href: routes.admin.documents },
      { section: "Records", label: "Tags", icon: "tag", href: routes.admin.tags },
    ],
  },
  {
    id: "media",
    short: "Media Library",
    category: "Marketing",
    label: "Media Library",
    icon: "image",
    description: "Brand assets and client marketing files",
    items: [{ label: "Media Library", icon: "image", href: routes.admin.mediaLibrary }],
  },
  {
    id: "finance",
    short: "Finance",
    category: "Billing",
    label: "Finance",
    icon: "receipt",
    description: "Overview, packages, invoices and transactions",
    items: [
      { label: "Overview", icon: "dashboard", href: routes.admin.financeOverview },
      { label: "Products & Packages", icon: "layers", href: routes.admin.products },
      { label: "Invoices", icon: "receipt", href: routes.admin.invoices },
      { label: "Transactions", icon: "card", href: routes.admin.transactions },
    ],
  },
];

/**
 * Opened from the account avatar at the foot of the rail rather than from a
 * rail button: the user's own profile plus workspace settings.
 */
export const accountGroup: SidebarGroup = {
  id: "account",
  short: "Account",
  label: "Account",
  icon: "user",
  description: "Your profile and workspace settings",
  items: [
    { label: "Profile", icon: "user", href: routes.admin.profile },
    { label: "Team Members", icon: "users", href: routes.admin.team },
    { label: "Roles & Permissions", icon: "shield", href: routes.admin.roles },
    { label: "Integrations", icon: "plug", href: routes.admin.integrations },
    { label: "Settings", icon: "sliders", href: routes.admin.settings },
  ],
};
