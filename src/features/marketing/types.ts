import type { IconName } from "@/assets/icons/paths";
import type { KpiItem } from "@/components/ui/KpiGrid";
import type { Tone } from "@/components/ui/tone";

// TODO(api): replace with Zod schemas once the CRM Server's endpoints exist.

export type CampaignStatus = "Sent" | "Scheduled" | "Draft" | "Sending";

/** A campaign as the list shows it. Dates are ISO strings. */
export type Campaign = {
  id: string;
  name: string;
  subject: string;
  status: CampaignStatus;
  fromName: string;
  fromEmail: string;
  /** "All contacts" or the chosen tags' names. */
  audience: string;
  audienceAll: boolean;
  tagIds: string[];
  /** Estimated when scheduled, exact once sending starts. */
  recipients: number;
  sentCount: number;
  failedCount: number;
  scheduledAt: string | null;
  sentAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

/** A campaign with everything the designer needs. */
export type CampaignDetail = Campaign & {
  preheader: string;
  replyTo: string;
  design: EmailDesign | Record<string, never>;
  html: string;
};

export type SenderSettings = { fromName: string; fromEmail: string; replyTo: string };

export type Audience = { all: number; tags: { id: string; name: string; count: number }[]; unsubscribed: number };

export type CampaignInput = {
  name: string;
  subject: string;
  preheader: string;
  fromName: string;
  fromEmail: string;
  replyTo: string;
  design: EmailDesign;
  html: string;
  audienceAll: boolean;
  tagIds: string[];
};

export type CampaignResult = { ok: true; campaign: CampaignDetail } | { ok: false; error: string };

export type FunnelStep = { label: string; value: number };

export type EmailCampaignsData = {
  kpis: KpiItem[];
  campaigns: Campaign[];
  latest: { name: string; sentOn: string; funnel: FunnelStep[] };
  sender: SenderSettings;
};

export type EmailCampaignEditorData = { campaign: CampaignDetail; audience: Audience; sender: SenderSettings };

// ---- Email designer ------------------------------------------------------------

export type Align = "left" | "center" | "right";
export type EmailFont = "sans" | "serif" | "rounded" | "mono";

export type EmailStyles = {
  /** Behind the email. */
  background: string;
  /** The email's card. */
  surface: string;
  text: string;
  /** Headings, links and the default button color. */
  accent: string;
  font: EmailFont;
  /** Content width in px (480–720). */
  width: number;
  /** Corner radius of the card in px. */
  radius: number;
};

type BlockBase = { id: string };

export type EmailBlock = BlockBase &
  (
    | { type: "logo"; src: string; alt: string; href: string; width: number; align: Align }
    | { type: "heading"; text: string; size: "large" | "medium" | "small"; align: Align; color: string }
    | { type: "text"; text: string; align: Align; size: number; color: string }
    | { type: "image"; src: string; alt: string; href: string; width: number; align: Align; caption: string }
    | { type: "button"; label: string; href: string; align: Align; color: string; textColor: string; radius: number; full: boolean }
    | { type: "divider"; color: string; thickness: number }
    | { type: "spacer"; height: number }
    | { type: "footer"; text: string }
  );

export type EmailBlockType = EmailBlock["type"];

export type EmailDesign = { version: 1; styles: EmailStyles; blocks: EmailBlock[] };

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
