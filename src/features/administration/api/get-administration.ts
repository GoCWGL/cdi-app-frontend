import type { IntegrationsData, RolesData, TeamData, WorkspaceSettingsData } from "../types";
import { mockIntegrations, mockRoles, mockTeam, mockWorkspaceSettings } from "./mock-data";

// TODO(api): replace with apiRequest calls via lib/api ("/team", "/roles", "/integrations", "/workspace/settings").

export async function getTeam(): Promise<TeamData> {
  return mockTeam;
}

export async function getRoles(): Promise<RolesData> {
  return mockRoles;
}

export async function getIntegrations(): Promise<IntegrationsData> {
  return mockIntegrations;
}

export async function getWorkspaceSettings(): Promise<WorkspaceSettingsData> {
  return mockWorkspaceSettings;
}
