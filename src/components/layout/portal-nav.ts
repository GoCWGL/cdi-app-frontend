import type { IconName } from "@/assets/icons/paths";
import type { PortalRoutes } from "@/config/routes";

export type PortalNavItem = {
  label: string;
  /** Which portal route this links to; resolved against the portal's base path. */
  route: keyof PortalRoutes;
  icon: IconName;
  badge?: string;
};

// TODO(api): badge counts are placeholders until the CRM Server exposes them.
export const portalMainItems: PortalNavItem[] = [
  { label: "Dashboard", route: "dashboard", icon: "dashboard" },
  { label: "Leads", route: "leads", icon: "target", badge: "8" },
  { label: "Announcements", route: "announcements", icon: "megaphone", badge: "2" },
  { label: "Marketing", route: "marketing", icon: "image" },
  { label: "Memberships", route: "memberships", icon: "star" },
];

export const portalAccountItems: PortalNavItem[] = [
  { label: "Settings", route: "settings", icon: "sliders" },
  { label: "Profile", route: "profile", icon: "user" },
];
