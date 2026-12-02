import type { IconName } from "@/assets/icons/paths";
import type { KpiItem } from "@/components/ui/KpiGrid";
import type { Tone } from "@/components/ui/tone";

// TODO(api): replace with Zod schemas once the CRM Server's endpoints exist.

export type CampaignStatus = "Sent" | "Scheduled" | "Draft" | "Sending";

export type Campaign = {
  id: string;
  name: string;
  subject: string;
  status: CampaignStatus;
  audience: string;
  recipients: number;
  date: string;
  /** Percentages; null until sent. */
  openRate: number | null;
  clickRate: number | null;
};

export type FunnelStep = { label: string; value: number };

export type EmailCampaignsData = {
  kpis: KpiItem[];
  campaigns: Campaign[];
  latest: { name: string; sentOn: string; funnel: FunnelStep[] };
};

export type Channel = "SMS" | "Email";

export type Message = { id: string; from: "them" | "us"; text: string; time: string; channel: Channel };

export type Conversation = {
  id: string;
  name: string;
  phone: string;
  tag: string;
  unread: number;
  preview: string;
  time: string;
  messages: Message[];
};

export type MessagesData = { kpis: KpiItem[]; conversations: Conversation[] };

export type FlowStep = { label: string; icon: IconName; tone: Tone };

export type Automation = {
  id: string;
  name: string;
  description: string;
  trigger: FlowStep;
  steps: FlowStep[];
  active: boolean;
  enrolled: number;
  completed: string;
  lastRun: string;
};

export type AutomationTemplate = { name: string; description: string; icon: IconName; tone: Tone };

export type AutomationsData = { kpis: KpiItem[]; automations: Automation[]; templates: AutomationTemplate[] };
