import { features, type Feature } from "@/lib/auth/access";
import type { IconName } from "@/assets/icons/paths";
import type { IntegrationsData, PermissionAction, RolesData, WorkspaceSettingsData } from "../types";
import { getTeamMembers } from "./get-team";
import { integrationCatalog, workspaceSettingsDefaults } from "./defaults";

// TODO(api): integrations and workspace settings have no CRM Server endpoints yet; the team is live in get-team.ts.

const featureIcons: Record<Feature, IconName> = {
  clients: "briefcase",
  products: "layers",
  leads: "userPlus",
  client_progress: "trendUp",
  social_posts: "megaphoneSmall",
  media: "image",
  billing: "receipt",
  tasks: "checkSquare",
};

const all: PermissionAction[] = ["view", "create", "edit", "delete"];

/**
 * The CRM Server's two staff roles. A Super Admin has every feature; an Admin
 * has only the features a Super Admin picks for them on the Team page, so the
 * Admin row shows nothing granted by default.
 */
export async function getRoles(): Promise<RolesData> {
  const team = await getTeamMembers();
  return {
    modules: features.map((f) => ({ id: f.id, label: f.label, icon: featureIcons[f.id] })),
    roles: [
      {
        name: "Super Admin",
        description: "Every feature, plus the team and settings.",
        tone: "primary",
        locked: true,
        grants: Object.fromEntries(features.map((f) => [f.id, all])),
      },
      {
        name: "Admin",
        description: "Only the features a Super Admin assigns to each person on the Team page.",
        tone: "violet",
        locked: true,
        grants: Object.fromEntries(features.map((f) => [f.id, [] as PermissionAction[]])),
      },
    ],
    memberCounts: {
      "Super Admin": team.filter((m) => m.role === "Super Admin").length,
      Admin: team.filter((m) => m.role === "Admin").length,
    },
  };
}

export async function getIntegrations(): Promise<IntegrationsData> {
  return { integrations: integrationCatalog };
}

/** Workspace settings, with seats counted from the team. */
export async function getWorkspaceSettings(): Promise<WorkspaceSettingsData> {
  const team = await getTeamMembers();
  const active = team.filter((m) => m.status !== "Inactive").length;
  return {
    ...workspaceSettingsDefaults,
    plan: { ...workspaceSettingsDefaults.plan, seats: `${active} team member${active === 1 ? "" : "s"}` },
  };
}
