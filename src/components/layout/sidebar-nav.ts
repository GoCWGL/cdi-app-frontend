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
};

export type SidebarGroup = {
  id: string;
  short: string;
  label: string;
  icon: IconName;
  description: string;
  premium?: boolean;
  items: SidebarItem[];
};

// TODO(api): badge counts are placeholders until the CRM Server exposes them.
export const sidebarGroups: SidebarGroup[] = [
  {
    id: "overview",
    short: "Dashboard",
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
    label: "Contacts",
    icon: "users",
    description: "People and relationships",
    items: [{ label: "Contacts", icon: "users", href: routes.admin.contacts }],
  },
  {
    id: "clients",
    short: "Clients",
    label: "Clients",
    icon: "briefcase",
    description: "Everything after the sale",
    items: [
      { label: "Clients", icon: "briefcase", href: routes.admin.clients },
      { label: "Onboarding", icon: "checkCircle", badge: "3" },
      { label: "Client Progress", icon: "trendUp" },
      { label: "Media Library", icon: "file" },
    ],
  },
  {
    id: "ops",
    short: "Operations",
    label: "Operations",
    icon: "checkSquare",
    description: "Day-to-day business work",
    items: [
      { label: "Tasks", icon: "checkSquare", badge: "5" },
      { label: "Calendar", icon: "calendar" },
      { label: "Forms", icon: "clipboard" },
      { label: "Pages & Website", icon: "globe" },
      { label: "Documents", icon: "file" },
    ],
  },
  {
    id: "marketing",
    short: "Marketing",
    label: "Marketing & Automation",
    icon: "zap",
    description: "Reach and nurture contacts",
    items: [
      { label: "Email Campaigns", icon: "mail" },
      { label: "SMS & Communications", icon: "message" },
      { label: "Automations", icon: "zap" },
    ],
  },
  {
    id: "finance",
    short: "Finance",
    label: "Finance",
    icon: "receipt",
    description: "Get paid and track revenue",
    items: [
      { label: "Products & Packages", icon: "tag" },
      { label: "Invoices", icon: "receipt" },
      { label: "Payments", icon: "card" },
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
    { label: "Team Members", icon: "users" },
    { label: "Roles & Permissions", icon: "shield" },
    { label: "Integrations", icon: "plug" },
    { label: "Settings", icon: "sliders" },
  ],
};
