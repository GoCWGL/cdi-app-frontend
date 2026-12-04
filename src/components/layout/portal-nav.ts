import type { IconName } from "@/assets/icons/paths";
import type { PortalRoutes } from "@/config/routes";

export type PortalNavItem = {
  label: string;
  /** Which portal route this links to; resolved against the portal's base path. */
  route: keyof PortalRoutes;
  icon: IconName;
  badge?: string;
};

export type PortalNavGroup = { label: string; items: PortalNavItem[] };

// TODO(api): badge counts are placeholders until the CRM Server exposes them.
export const portalNavGroups: PortalNavGroup[] = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", route: "dashboard", icon: "dashboard" },
      { label: "Announcements", route: "announcements", icon: "megaphone", badge: "2" },
    ],
  },
  {
    label: "Growth",
    items: [
      { label: "Leads", route: "leads", icon: "target", badge: "8" },
      { label: "Marketing", route: "marketing", icon: "image" },
      { label: "Social Posts", route: "socialPosts", icon: "send" },
    ],
  },
  {
    label: "Billing",
    items: [{ label: "Memberships", route: "memberships", icon: "star" }],
  },
];

/** Pinned to the bottom of the menu. */
export const portalAccountGroup: PortalNavGroup = {
  label: "Account",
  items: [
    { label: "Settings", route: "settings", icon: "sliders" },
    { label: "Profile", route: "profile", icon: "user" },
  ],
};
