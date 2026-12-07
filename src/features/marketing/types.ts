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

export type AutomationActionKind = "add_tag" | "create_task" | "notify";
export const automationActionKinds: readonly AutomationActionKind[] = ["add_tag", "create_task", "notify"];

/** add_tag: text is the tag. create_task: text is the title, userId the assignee, days the due date. notify: userId, text a note. */
export type AutomationAction = { kind: AutomationActionKind; text: string; userId: string | null; days: number };

export type Automation = {
  id: string;
  name: string;
  description: string;
  trigger: "form_submitted";
  /** null: every form. */
  formId: string | null;
  /** "" for every form, "Deleted form" when its form is gone. */
  formName: string;
  actions: AutomationAction[];
  active: boolean;
  runs: number;
  lastRunAt: string | null;
  createdAt: string | null;
};

export type AutomationInput = { name: string; description: string; formId: string | null; actions: AutomationAction[]; active: boolean };
export type AutomationResult = { ok: true; automation: Automation } | { ok: false; error: string };

export type AutomationTemplate = { name: string; description: string; icon: IconName; tone: Tone; input: AutomationInput };
export type PickOption = { id: string; name: string };

export type AutomationsData = {
  kpis: KpiItem[];
  automations: Automation[];
  templates: AutomationTemplate[];
  forms: (PickOption & { status: string })[];
  staff: PickOption[];
};
