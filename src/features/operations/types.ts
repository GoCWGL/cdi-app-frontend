import type { KpiItem } from "@/components/ui/KpiGrid";
import type { Tone } from "@/components/ui/tone";

// TODO(api): replace with Zod schemas once the CRM Server's endpoints exist.

export const taskPriorities = ["High", "Medium", "Low"] as const;
export const taskStatuses = ["To do", "In progress", "Waiting", "Done"] as const;

export type TaskPriority = (typeof taskPriorities)[number];
export type TaskStatus = (typeof taskStatuses)[number];

/** A team member a task can be assigned to. */
export type TaskAssignee = { id: string; name: string };

/** One step of a task, ticked off on its own. */
export type ChecklistItem = { id: string; text: string; done: boolean };

/** Most steps one task's checklist can hold (the CRM Server enforces the same). */
export const MAX_CHECKLIST_ITEMS = 30;

/** Longest task description (the CRM Server enforces the same). */
export const TASK_DESCRIPTION_MAX = 5000;

export type Task = {
  id: string;
  title: string;
  relatedTo: string;
  /** What the task is and how to do it (may be ""). */
  description: string;
  assigneeId: string | null;
  assignee: string;
  /** Display label, e.g. "Today", "Dec 10" or "No due date". */
  due: string;
  /** The due date as YYYY-MM-DD, or "" with none (for editing). */
  dueDate: string;
  /** Drives the "Due today" / "Overdue" views. */
  dueState: "overdue" | "today" | "upcoming" | "none";
  priority: TaskPriority;
  status: TaskStatus;
  mine: boolean;
  /** Who handed the task to its assignee: the creator, or whoever last reassigned it. */
  assignedById: string | null;
  /** Their name, or "" when nobody is recorded. */
  assignedBy: string;
  checklist: ChecklistItem[];
  /** ISO timestamp, or "" when unknown. */
  createdAt: string;
};

/** A picture on a task comment; shown through /api/tasks/…/images/…. */
export type TaskCommentImage = { id: string; name: string; contentType: string; sizeBytes: number };

/** A note a teammate left on a task. */
export type TaskComment = {
  id: string;
  authorId: string | null;
  author: string;
  body: string;
  images: TaskCommentImage[];
  /** ISO timestamp. */
  createdAt: string;
  /** Written by the signed-in admin. */
  mine: boolean;
};

/** Images per comment, and size limits (the CRM Server enforces the same per image). */
export const MAX_COMMENT_IMAGES = 4;
export const MAX_COMMENT_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_COMMENT_UPLOAD_BYTES = 25 * 1024 * 1024;

export type TasksData = { kpis: KpiItem[]; tasks: Task[] };

/** What the New task form sends. `due` is an ISO date or "". */
export type TaskInput = {
  title: string;
  relatedTo: string;
  description: string;
  assigneeId: string;
  due: string;
  priority: TaskPriority;
  status: TaskStatus;
  /** `id` keeps an existing step (and its tick) when editing. */
  checklist: { id?: string; text: string; done: boolean }[];
};

export type TaskResult = { ok: true; title: string; assignee: string } | { ok: false; error: string };

export type EventKind = "Session" | "Discovery call" | "Internal" | "Workshop";

export type CalendarEvent = {
  id: string;
  title: string;
  who: string;
  kind: EventKind;
  /** 0 = Monday. */
  day: number;
  /** Decimal hours, e.g. 9.5 = 9:30. */
  start: number;
  end: number;
  location: string;
};

export type BookingLink = { name: string; duration: string; booked: number; tone: Tone };

export type CalendarData = {
  /** Monday of the week shown, ISO date. */
  weekStart: string;
  /** Index of today within weekStart's week. */
  todayIndex: number;
  events: CalendarEvent[];
  bookingLinks: BookingLink[];
};

export type FormStatus = "Live" | "Draft" | "Paused";

export type CrmForm = {
  id: string;
  name: string;
  purpose: string;
  status: FormStatus;
  views: number;
  submissions: number;
  lastSubmission: string;
  placedOn: string;
};

export type FormSubmission = { id: string; who: string; form: string; when: string };

export type FormsData = { kpis: KpiItem[]; forms: CrmForm[]; submissions: FormSubmission[] };

export type PageKind = "Website" | "Landing page" | "Sales page";

export type SitePage = {
  id: string;
  title: string;
  path: string;
  kind: PageKind;
  status: "Published" | "Draft";
  visits: number;
  conversion: string;
  updated: string;
};

export type WebsiteData = {
  domain: string;
  status: string;
  visits: { label: string; value: number }[];
  kpis: KpiItem[];
  pages: SitePage[];
  seo: { label: string; ok: boolean }[];
};

export type DocStatus = "Signed" | "Awaiting signature" | "Viewed" | "Draft";
export type DocKind = "Agreement" | "Proposal" | "Intake" | "Template" | "Policy";

/** Who a document belongs to: one client's id, every client, or internal only. */
export type DocAudience = string | typeof ALL_CLIENTS | null;
export const ALL_CLIENTS = "all";

export type CrmDocument = {
  id: string;
  name: string;
  kind: DocKind;
  /** A client id, ALL_CLIENTS (shown in every portal), or null (internal, never in a portal). */
  clientId: DocAudience;
  /** Display name, filled in from the client list. */
  client: string;
  status: DocStatus;
  owner: string;
  updated: string;
};

export type DocumentsData = { kpis: KpiItem[]; documents: CrmDocument[]; templates: { name: string; uses: number }[] };

/** A label for grouping contacts (and later deals and clients). */
export type CrmTag = {
  id: string;
  name: string;
  description: string;
  tone: Tone;
  /** Contacts carrying the tag, counted from Contacts. */
  contacts: number;
  /** A few of those contacts, for the "Used by" column. */
  sample: string[];
  createdBy: string;
  updated: string;
};

export type TagsData = { tags: CrmTag[] };
