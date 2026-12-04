import type { IconName } from "@/assets/icons/paths";
import { routes } from "@/config/routes";

export type SidebarItem = {
  label: string;
  icon: IconName;
  /** Omitted for modules that are not built yet. */
  href?: string;
  badge?: string;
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

// TODO(api): badge counts are placeholders until the CRM Server exposes them.
export const sidebarGroups: SidebarGroup[] = [
  {
    id: "overview",
    short: "Dashboard",
    category: "Overview",
    label: "Dashboard",
    icon: "dashboard",
    description: "Your business at a glance",
    items: [
      { label: "Dashboard", icon: "dashboard", href: routes.admin.dashboard },
    ],
  },
  {
    id: "contacts",
    short: "Contacts",
    category: "People",
    label: "Contacts",
    icon: "users",
    description: "People and relationships",
    items: [{ label: "Contacts", icon: "users", href: routes.admin.contacts }],
  },
  {
    id: "clients",
    short: "Clients",
    category: "People",
    label: "Clients",
    icon: "briefcase",
    description: "Everything after the sale",
    items: [{ label: "Clients", icon: "briefcase", href: routes.admin.clients }],
  },
  {
    id: "client-progress",
    short: "Client Progress",
    category: "Business",
    label: "Client Progress",
    icon: "trendUp",
    description: "Leads and results for each client",
    items: [{ label: "Client Progress", icon: "trendUp", href: routes.admin.clientProgress }],
  },
  {
    id: "ops",
    short: "Operations",
    category: "Business",
    label: "Operations",
    icon: "checkSquare",
    description: "Planning, outreach and your website",
    items: [
      { section: "Planning", label: "Tasks", icon: "checkSquare", href: routes.admin.tasks, badge: "5" },
      { section: "Planning", label: "Calendar", icon: "calendar", href: routes.admin.calendar },
      { section: "Outreach", label: "Email Campaigns", icon: "mail", href: routes.admin.emailCampaigns },
      { section: "Outreach", label: "Automations", icon: "zap", href: routes.admin.automations },
      { section: "Website & forms", label: "Pages & Website", icon: "globe", href: routes.admin.website },
      { section: "Website & forms", label: "Forms", icon: "clipboard", href: routes.admin.forms },
      { section: "Organization", label: "Tags", icon: "tag", href: routes.admin.tags },
    ],
  },
  {
    id: "social-posts",
    short: "Social Posts",
    category: "Business",
    label: "Social Posts",
    icon: "send",
    description: "Post cards for clients to approve",
    items: [{ label: "Social Posts", icon: "send", href: routes.admin.socialPosts }],
  },
  {
    id: "marketing",
    short: "Marketing",
    category: "Business",
    label: "Marketing",
    icon: "megaphone",
    description: "Documents and brand assets",
    items: [
      { label: "Documents", icon: "file", href: routes.admin.documents },
      { label: "Media Library", icon: "image", href: routes.admin.mediaLibrary },
    ],
  },
  {
    id: "finance",
    short: "Finance",
    category: "Business",
    label: "Finance",
    icon: "receipt",
    description: "Get paid and track revenue",
    items: [
      { label: "Products & Packages", icon: "tag", href: routes.admin.products },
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
