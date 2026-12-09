import type { IconName } from "@/assets/icons/paths";
import type { PortalRoutes } from "@/config/routes";

export type PortalNavItem = {
  label: string;
  /** Which portal route this links to; resolved against the portal's base path. */
  route: keyof PortalRoutes;
  icon: IconName;
  /** A section of the page, opened with ?section=; the page's first section when the URL names none. */
  section?: string;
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
];

/** Pinned to the bottom of the main menu, just above the signed-in user. */
export const portalFooterGroups: PortalNavGroup[] = [
  {
    label: "Billing",
    items: [{ label: "Memberships", route: "memberships", icon: "star" }],
  },
];

/**
 * The client's own account pages, plus each section of Settings. Not in the
 * main menu: clicking the client's name (or the user in the footer) opens them
 * in a second sidebar beside it.
 */
export const portalAccountGroups: PortalNavGroup[] = [
  {
    label: "Account",
    items: [
      { label: "Profile", route: "profile", icon: "user" },
      { label: "Integrations", route: "integrations", icon: "plug" },
    ],
  },
  {
    label: "Settings",
    items: [
      { label: "Business", route: "settings", section: "business", icon: "building" },
      { label: "Notifications", route: "settings", section: "notifications", icon: "bell" },
      { label: "Team access", route: "settings", section: "team", icon: "users" },
      { label: "Security", route: "settings", section: "security", icon: "shield" },
    ],
  },
];
