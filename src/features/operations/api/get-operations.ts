import { serverGet, serverGetIfAllowed } from "@/lib/api/server";
import { today } from "@/lib/time/today";
import {
  ALL_CLIENTS,
  type CalendarData,
  type CrmDocument,
  type CrmTag,
  type DocumentsData,
  type FormsData,
  type TagsData,
  type Task,
  type TaskAssignee,
  type TasksData,
  type WebsiteData,
} from "../types";

// The CRM Server has no calendar, forms, pages, documents or tags endpoints yet,
// so those screens start empty.
// TODO(api): replace with apiRequest calls via lib/api ("/calendar", "/forms", "/pages", "/documents", "/tags").

/** A task as the CRM Server's GET /tasks returns it (after snake_case → camelCase). */
type ApiTask = Omit<Task, "due" | "dueDate" | "createdAt"> & { assigneeId: string | null; due: string | null; createdAt?: string | null };

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

function dueLabel(task: ApiTask): string {
  if (task.status === "Done") return "Done";
  if (!task.due) return "No due date";
  if (task.dueState === "today") return "Today";
  return shortDate.format(new Date(`${task.due}T00:00:00Z`));
}

/** Everyone's tasks from the CRM Server, with the headline counts worked out from them. */
export async function getTasks(): Promise<TasksData> {
  return toTasksData(await serverGet<ApiTask[]>("/tasks"));
}

/** Active team members a task can be assigned to (empty without the Tasks area). */
export async function getTaskAssignees(): Promise<TaskAssignee[]> {
  return (await serverGetIfAllowed<TaskAssignee[]>("/tasks/assignees")) ?? [];
}

/** Tasks assigned to the signed-in admin; every admin can see their own, with or without the Tasks area. */
export async function getMyTasks(): Promise<Task[]> {
  return toTasksData((await serverGetIfAllowed<ApiTask[]>("/tasks/mine")) ?? []).tasks;
}

/** Like getTasks, but null for an admin who hasn't been given Tasks (so the dashboard still loads). */
export async function getTasksIfAllowed(): Promise<TasksData | null> {
  const apiTasks = await serverGetIfAllowed<ApiTask[]>("/tasks");
  return apiTasks && toTasksData(apiTasks);
}

function toTasksData(apiTasks: ApiTask[]): TasksData {
  const tasks: Task[] = apiTasks.map((t) => ({
    id: t.id,
    title: t.title,
    relatedTo: t.relatedTo,
    description: t.description ?? "",
    assigneeId: t.assigneeId,
    assignee: t.assignee,
    due: dueLabel(t),
    dueDate: t.due ?? "",
    dueState: t.dueState,
    priority: t.priority,
    status: t.status,
    mine: t.mine,
    assignedById: t.assignedById ?? null,
    assignedBy: t.assignedBy ?? "",
    checklist: Array.isArray(t.checklist) ? t.checklist : [],
    createdAt: t.createdAt ?? "",
  }));
  const open = tasks.filter((t) => t.status !== "Done");
  const dueToday = open.filter((t) => t.dueState === "today").length;
  const overdue = open.filter((t) => t.dueState === "overdue").length;
  const done = tasks.length - open.length;
  return {
    kpis: [
      { label: "Open tasks", value: String(open.length), delta: `of ${tasks.length}`, sub: "not done yet", icon: "checkSquare", tone: "primary" },
      { label: "Due today", value: String(dueToday), delta: "Today", sub: "still open", icon: "clock", tone: "info" },
      { label: "Overdue", value: String(overdue), delta: "Late", sub: "past their due date", icon: "alert", tone: "danger" },
      { label: "Completed", value: String(done), delta: "Done", sub: "marked done", icon: "checkCircle", tone: "success" },
    ],
    tasks,
  };
}

/** This week (Monday first) with no events until the CRM Server has a calendar. */
export async function getCalendar(): Promise<CalendarData> {
  const now = await today();
  const todayIndex = (now.getUTCDay() + 6) % 7;
  const monday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - todayIndex));
  return { weekStart: monday.toISOString().slice(0, 10), todayIndex, events: [], bookingLinks: [] };
}

export async function getForms(): Promise<FormsData> {
  return {
    kpis: [
      { label: "Live forms", value: "0", delta: "—", sub: "published", icon: "clipboard", tone: "primary" },
      { label: "Submissions", value: "0", delta: "—", sub: "last 30 days", icon: "send", tone: "info" },
      { label: "Avg. conversion", value: "—", delta: "—", sub: "views → submits", icon: "trendUp", tone: "success" },
      { label: "Form views", value: "0", delta: "—", sub: "last 30 days", icon: "eye", tone: "violet" },
    ],
    forms: [],
    submissions: [],
  };
}

export async function getWebsite(): Promise<WebsiteData> {
  return {
    domain: "",
    status: "Not published",
    visits: [],
    kpis: [
      { label: "Visitors", value: "0", delta: "—", sub: "last 30 days", icon: "eye", tone: "info" },
      { label: "Leads from site", value: "0", delta: "—", sub: "last 30 days", icon: "userPlus", tone: "primary" },
      { label: "Site conversion", value: "—", delta: "—", sub: "visitors → leads", icon: "trendUp", tone: "success" },
      { label: "Published pages", value: "0", delta: "—", sub: "live", icon: "globe", tone: "violet" },
    ],
    pages: [],
    seo: [],
  };
}

/** Every document. Empty until the CRM Server stores documents. */
export async function getDocuments(): Promise<DocumentsData> {
  const documents: CrmDocument[] = [];
  return {
    kpis: [
      { label: "Awaiting signature", value: "0", delta: "—", sub: "sent", icon: "edit", tone: "warning" },
      { label: "Signed this month", value: "0", delta: "—", sub: "this month", icon: "checkCircle", tone: "success" },
      { label: "Avg. time to sign", value: "—", delta: "—", sub: "no signed documents yet", icon: "clock", tone: "info" },
      { label: "Templates", value: "0", delta: "—", sub: "to reuse", icon: "copy", tone: "violet" },
    ],
    documents,
    templates: [],
  };
}

/**
 * What one client sees in their portal: documents for them plus ones shared
 * with every client. Drafts and internal documents never reach a portal.
 */
export async function getClientDocuments(clientId: string): Promise<CrmDocument[]> {
  const { documents } = await getDocuments();
  return documents.filter((d) => (d.clientId === clientId || d.clientId === ALL_CLIENTS) && d.status !== "Draft");
}

/** A tag as the CRM Server's GET /tags returns it. */
type ApiTag = Omit<CrmTag, "updated" | "tone"> & { tone: string; updated: string | null };

const TAG_TONES = new Set<string>(["indigo", "primary", "violet", "teal", "sky", "amber", "info", "green", "pink"]);

/** Every tag with how many contacts carry it, most used first (Super Admins only). */
export async function getTags(): Promise<TagsData> {
  const tags = await serverGet<ApiTag[]>("/tags");
  return {
    tags: tags.map((t) => ({
      ...t,
      tone: (TAG_TONES.has(t.tone) ? t.tone : "indigo") as CrmTag["tone"],
      updated: t.updated ? shortDate.format(new Date(t.updated)) : "—",
    })),
  };
}
