import type { Tone } from "@/components/ui/tone";

export type ToggleSetting = {
  key: string;
  label: string;
  description: string;
  enabled: boolean;
};

export type TeamRole = "Owner" | "Manager" | "Viewer";

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  tone: Tone;
  /** "invited" until the teammate accepts their email invite. Missing means active. */
  status?: "active" | "invited";
};

/** How many teammates a client may invite besides the account owner. */
export const TEAM_INVITE_LIMIT = 3;

export type SettingsData = {
  business: { name: string; website: string; phone: string; billingEmail: string };
  offices: { name: string; tone: Tone }[];
  notifications: ToggleSetting[];
  security: ToggleSetting[];
  team: TeamMember[];
};
