import type { IconName } from "@/assets/icons/paths";
import type { Tone } from "@/components/ui/tone";

// TODO(api): replace with Zod schemas once the CRM Server's endpoints exist.

export type RoleName = "Owner" | "Admin" | "Outreach manager" | "Coordinator" | "Billing";

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  title: string;
  role: RoleName;
  status: "Active" | "Invited";
  clients: number;
  lastActive: string;
  twoFactor: boolean;
};

export type TeamData = { seats: { used: number; total: number }; members: TeamMember[] };

export type PermissionAction = "view" | "create" | "edit" | "delete";

export type PermissionModule = { id: string; label: string; icon: IconName };

export type Role = {
  name: RoleName;
  description: string;
  tone: Tone;
  locked?: boolean;
  /** module id → allowed actions. */
  grants: Record<string, PermissionAction[]>;
};

export type RolesData = { modules: PermissionModule[]; roles: Role[]; memberCounts: Record<RoleName, number> };

export type IntegrationCategory = "Calendar" | "Communication" | "Payments" | "Marketing" | "Productivity";

export type Integration = {
  id: string;
  name: string;
  mark: string;
  tone: Tone;
  category: IntegrationCategory;
  description: string;
  connected: boolean;
  detail?: string;
};

export type IntegrationsData = { integrations: Integration[] };

export type WorkspaceSettingsData = {
  general: { name: string; legalName: string; supportEmail: string; phone: string; timeZone: string; currency: string; timeZones: string[]; currencies: string[] };
  brand: { colors: string[]; selected: string };
  notifications: { key: string; label: string; description: string; enabled: boolean }[];
  security: { key: string; label: string; description: string; enabled: boolean }[];
  plan: { name: string; renews: string; seats: string; storage: string };
};
