import type { IconName } from "@/assets/icons/paths";
import type { clientProfileRoutes } from "@/config/routes";

type ProfileTab = { label: string; route: keyof ReturnType<typeof clientProfileRoutes>; icon: IconName };

/** Overview first, then the client portal's pages in the order its menu shows them. */
export const profileTabs: readonly ProfileTab[] = [
  { label: "Overview", route: "overview", icon: "building" },
  { label: "Dashboard", route: "dashboard", icon: "dashboard" },
  { label: "Leads", route: "leads", icon: "target" },
  { label: "Announcements", route: "announcements", icon: "megaphone" },
  { label: "Marketing", route: "marketing", icon: "image" },
  { label: "Memberships", route: "memberships", icon: "star" },
  { label: "Settings", route: "settings", icon: "sliders" },
  { label: "Profile", route: "profile", icon: "user" },
];
