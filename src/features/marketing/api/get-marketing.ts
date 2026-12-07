import { serverGet } from "@/lib/api/server";
import type { Automation, AutomationsData, EmailCampaignsData, MessagesData, PickOption } from "../types";
import { automationTemplates, emptyEmailCampaigns, emptyMessages } from "./empty-data";

// TODO(api): replace with apiRequest calls via lib/api ("/campaigns", "/conversations").

export async function getEmailCampaigns(): Promise<EmailCampaignsData> {
  return emptyEmailCampaigns;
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
