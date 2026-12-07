import type { IconName } from "@/assets/icons/paths";
import type { PortalRoutes } from "@/config/routes";

export type PortalNavItem = {
  label: string;
  /** Which portal route this links to; resolved against the portal's base path. */
  route: keyof PortalRoutes;
  icon: IconName;
};

export type PortalNavGroup = { label: string; items: PortalNavItem[] };

export const portalNavGroups: PortalNavGroup[] = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", route: "dashboard", icon: "dashboard" },
      { label: "Announcements", route: "announcements", icon: "megaphone" },
    ],
  },
  {
    label: "Growth",
    items: [
      { label: "Leads", route: "leads", icon: "target" },
      { label: "Marketing", route: "marketing", icon: "image" },
      { label: "Graphics Approval", route: "graphicsApproval", icon: "palette" },
      { label: "Social Media", route: "socialMedia", icon: "send" },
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
    { label: "Social Accounts", route: "socialAccounts", icon: "link" },
    { label: "Settings", route: "settings", icon: "sliders" },
    { label: "Profile", route: "profile", icon: "user" },
  ],
};
