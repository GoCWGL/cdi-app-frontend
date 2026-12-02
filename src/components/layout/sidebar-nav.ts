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
    short: "Home",
    label: "Overview",
    icon: "dashboard",
    description: "Your business at a glance",
    items: [
      { label: "Dashboard", icon: "dashboard", href: routes.admin.dashboard },
      { label: "Reports", icon: "barChart" },
      { label: "Calendar", icon: "calendar" },
    ],
  },
  {
    id: "crm",
    short: "CRM",
    label: "CRM",
    icon: "target",
    description: "Leads, people and opportunities",
    items: [
      { label: "Leads", icon: "target", badge: "12" },
      { label: "Contacts", icon: "users", href: routes.admin.contacts },
      { label: "Companies", icon: "building" },
      { label: "Sales Pipeline", icon: "pipeline", href: routes.admin.pipeline },
      { label: "Deals", icon: "dollar" },
    ],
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
      { label: "Programs & Services", icon: "layers" },
      { label: "Appointments & Sessions", icon: "calendar" },
      { label: "Client Progress", icon: "trendUp" },
    ],
  },
  {
    id: "courses",
    short: "Courses",
    label: "Courses & Learning",
    icon: "book",
    premium: true,
    description: "Sell and deliver online learning",
    items: [
      { label: "Courses", icon: "book" },
      { label: "Lessons", icon: "play", premium: true },
      { label: "Students & Enrollments", icon: "graduation", premium: true },
      { label: "Learning Progress", icon: "trendUp", premium: true },
      { label: "Certificates", icon: "award", premium: true },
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
  {
    id: "reports",
    short: "Reports",
    label: "Reports & Analytics",
    icon: "barChart",
    description: "Performance and insights",
    items: [
      { label: "Reports", icon: "barChart" },
      { label: "Dashboards", icon: "dashboard" },
    ],
  },
  {
    id: "workspace",
    short: "Settings",
    label: "Workspace",
    icon: "sliders",
    description: "Team, access and configuration",
    items: [
      { label: "Team Members", icon: "users" },
      { label: "Roles & Permissions", icon: "shield" },
      { label: "Integrations", icon: "plug" },
      { label: "Settings", icon: "sliders" },
    ],
  },
];
