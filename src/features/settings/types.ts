import type { Tone } from "@/components/ui/tone";

export type ToggleSetting = {
  key: string;
  label: string;
  description: string;
  enabled: boolean;
};

export type SocialAccount = {
  name: string;
  mark: string;
  tone: Tone;
  connected: boolean;
  handle?: string;
};

export type TeamRole = "Owner" | "Manager" | "Viewer";

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  tone: Tone;
};

export type SettingsData = {
  business: { name: string; website: string; phone: string; billingEmail: string };
  offices: { name: string; tone: Tone }[];
  notifications: ToggleSetting[];
  security: ToggleSetting[];
  socials: SocialAccount[];
  team: TeamMember[];
};
