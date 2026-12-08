import { serverGet, serverGetOrNull } from "@/lib/api/server";
import type {
  Audience,
  Automation,
  AutomationsData,
  Campaign,
  CampaignDetail,
  EmailCampaignEditorData,
  EmailCampaignsData,
  MessagesData,
  PickOption,
  SenderSettings,
} from "../types";
import { automationTemplates, emptyMessages } from "./empty-data";

// TODO(api): replace with apiRequest calls via lib/api ("/conversations").

const pct = (part: number, whole: number) => (whole ? `${((part / whole) * 100).toFixed(1)}%` : "—");

/** Campaigns with their delivery numbers, and the sender defaults (Super Admins only). */
export async function getEmailCampaigns(): Promise<EmailCampaignsData> {
  const [campaigns, sender, audience] = await Promise.all([
    serverGet<Campaign[]>("/email-campaigns"),
    serverGet<SenderSettings>("/email-campaigns/settings"),
    serverGet<Audience>("/email-campaigns/audience"),
  ]);
  const since = Date.now() - 30 * 86_400_000;
  const recent = campaigns.filter((c) => c.status === "Sent" && c.sentAt && Date.parse(c.sentAt) >= since);
  const delivered = recent.reduce((n, c) => n + c.sentCount, 0);
  const attempted = recent.reduce((n, c) => n + c.sentCount + c.failedCount, 0);
  const scheduled = campaigns.filter((c) => c.status === "Scheduled");
  const latest = campaigns
    .filter((c) => c.status === "Sent" && c.sentAt)
    .sort((a, b) => Date.parse(b.sentAt!) - Date.parse(a.sentAt!))[0];
  return {
    kpis: [
      { label: "Emails sent", value: delivered.toLocaleString("en-US"), delta: `${recent.length} campaign${recent.length === 1 ? "" : "s"}`, sub: "last 30 days", icon: "send", tone: "primary" },
      { label: "Delivery rate", value: pct(delivered, attempted), delta: "—", sub: attempted ? "accepted by the mail server" : "nothing sent yet", icon: "checkDouble", tone: "success" },
      { label: "Reachable contacts", value: audience.all.toLocaleString("en-US"), delta: "—", sub: "with an email address", icon: "users", tone: "info" },
      { label: "Unsubscribes", value: audience.unsubscribed.toLocaleString("en-US"), delta: "—", sub: "all time", icon: "logOut", tone: "neutral" },
    ],
    campaigns,
    sender,
    latest: latest
      ? {
          name: latest.name,
          sentOn: dateLabel.format(new Date(latest.sentAt!)),
          funnel: [
            { label: "Recipients", value: latest.recipients },
            { label: "Delivered", value: latest.sentCount },
            { label: "Failed", value: latest.failedCount },
          ],
        }
      : { name: scheduled.length ? `${scheduled.length} scheduled, none sent yet` : "No campaigns sent yet", sentOn: "", funnel: [] },
  };
}

const dateLabel = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

/** One campaign for the designer, with the audience picker's counts. Null when it doesn't exist. */
export async function getEmailCampaign(campaignId: string): Promise<EmailCampaignEditorData | null> {
  const campaign = await serverGetOrNull<CampaignDetail>(`/email-campaigns/${encodeURIComponent(campaignId)}`);
  if (!campaign) return null;
  const [audience, sender] = await Promise.all([
    serverGet<Audience>("/email-campaigns/audience"),
    serverGet<SenderSettings>("/email-campaigns/settings"),
  ]);
  return { campaign, audience, sender };
}

export async function getMessages(): Promise<MessagesData> {
  return emptyMessages;
}

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** Automations, plus the forms and teammates their builder can pick (Super Admins only). */
export async function getAutomations(): Promise<AutomationsData> {
  const [automations, forms, staff] = await Promise.all([
    serverGet<Automation[]>("/automations"),
    serverGet<(PickOption & { status: string })[]>("/forms"),
    serverGet<PickOption[]>("/tasks/assignees"),
  ]);
  const active = automations.filter((a) => a.active);
  const runs = automations.reduce((sum, a) => sum + a.runs, 0);
  const last = automations.map((a) => a.lastRunAt).filter((x): x is string => !!x).sort().at(-1);
  const watched = new Set(active.map((a) => a.formId ?? "*"));
  return {
    kpis: [
      { label: "Active workflows", value: String(active.length), delta: `${automations.length} total`, sub: "running", icon: "zap", tone: "primary" },
      { label: "Times run", value: runs.toLocaleString("en-US"), delta: "—", sub: "all time", icon: "refresh", tone: "violet" },
      {
        label: "Forms watched",
        value: watched.has("*") ? "All" : String(watched.size),
        delta: "—",
        sub: `of ${forms.length} form${forms.length === 1 ? "" : "s"}`,
        icon: "clipboard",
        tone: "info",
      },
      { label: "Last run", value: last ? shortDate.format(new Date(last)) : "—", delta: "—", sub: last ? "most recent" : "nothing yet", icon: "clock", tone: "success" },
    ],
    automations,
    templates: automationTemplates,
    forms: forms.map((f) => ({ id: f.id, name: f.name, status: f.status })),
    staff,
  };
}
