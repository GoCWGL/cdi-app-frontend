import type { IconName } from "@/assets/icons/paths";
import type { clientProfileRoutes } from "@/config/routes";

type ProfileTab = { label: string; route: keyof ReturnType<typeof clientProfileRoutes>; icon: IconName };

/** Overview (business, contact and sign-in details) first, then the portal pages an admin works in. */
export const profileTabs: readonly ProfileTab[] = [
  { label: "Overview", route: "overview", icon: "building" },
  { label: "Leads", route: "leads", icon: "target" },
  { label: "Marketing", route: "marketing", icon: "image" },
  { label: "Social Posts", route: "socialPosts", icon: "send" },
];
