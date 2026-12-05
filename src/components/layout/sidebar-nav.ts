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
 * and their results), Marketing (what we create and send for them) and
 * Operations (internal planning and finance).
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
    id: "social-posts",
    short: "Social Posts",
    category: "Marketing",
    label: "Social Posts",
    icon: "send",
    description: "Post cards for clients to approve",
    items: [{ label: "Social Posts", icon: "send", href: routes.admin.socialPosts }],
  },
  {
    id: "campaigns",
    short: "Campaigns",
    category: "Marketing",
    label: "Campaigns",
    icon: "mail",
    description: "Email campaigns and automated follow-ups",
    items: [
      { label: "Email Campaigns", icon: "mail", href: routes.admin.emailCampaigns },
      { label: "Automations", icon: "zap", href: routes.admin.automations },
    ],
  },
  {
    id: "website",
    short: "Website",
    category: "Marketing",
    label: "Website",
    icon: "globe",
    description: "Pages, landing pages and forms",
    items: [
      { label: "Pages & Website", icon: "globe", href: routes.admin.website },
      { label: "Forms", icon: "clipboard", href: routes.admin.forms },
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
    id: "planning",
    short: "Planning",
    category: "Operations",
    label: "Planning",
    icon: "checkSquare",
    description: "Tasks, schedule, documents and tags",
    items: [
      { section: "Work", label: "Tasks", icon: "checkSquare", href: routes.admin.tasks },
      { section: "Work", label: "Calendar", icon: "calendar", href: routes.admin.calendar },
      { section: "Records", label: "Documents", icon: "file", href: routes.admin.documents },
      { section: "Records", label: "Tags", icon: "tag", href: routes.admin.tags },
    ],
  },
  {
    id: "finance",
    short: "Finance",
    category: "Operations",
    label: "Finance",
    icon: "receipt",
    description: "Packages, invoices and payments",
    items: [
      { label: "Products & Packages", icon: "layers", href: routes.admin.products },
      { label: "Invoices", icon: "receipt", href: routes.admin.invoices },
      { label: "Payments", icon: "card", href: routes.admin.payments },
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
