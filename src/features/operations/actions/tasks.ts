"use server";

import { revalidatePath } from "next/cache";
import { routes } from "@/config/routes";
import { runAction, serverApi } from "@/lib/api/server";
import { authorizeAdmin, FORBIDDEN, isSafeId } from "@/lib/auth/session";
import {
  MAX_CHECKLIST_ITEMS,
  MAX_COMMENT_IMAGE_BYTES,
  MAX_COMMENT_IMAGES,
  MAX_COMMENT_UPLOAD_BYTES,
  TASK_DESCRIPTION_MAX,
  taskPriorities,
  taskStatuses,
  type TaskComment,
  type TaskInput,
  type TaskResult,
  type TaskStatus,
} from "../types";

// The CRM Server validates every field, checks the assignee is an active team
// member and notifies them (unless they assigned the task to themselves).

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** The form's checklist, trimmed and capped; blank steps are dropped. */
function cleanChecklist(value: unknown): { id?: string; text: string; done: boolean }[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => ({
      ...(isSafeId(item?.id) ? { id: item.id as string } : {}),
      text: String(item?.text ?? "").trim().slice(0, 200),
      done: item?.done === true,
    }))
    .filter((item) => item.text)
    .slice(0, MAX_CHECKLIST_ITEMS);
}

function refresh() {
  revalidatePath(routes.admin.tasks);
  revalidatePath(routes.admin.dashboard);
  revalidatePath(routes.admin.notifications);
  // The sidebar's open-task and unread badges.
  revalidatePath("/admin", "layout");
}

/** Admins with Tasks: creates a task and notifies whoever it's assigned to. */
export async function createTask(input: TaskInput): Promise<TaskResult> {
  if (!(await authorizeAdmin("tasks"))) return { ok: false, error: FORBIDDEN };
  const assigneeId = typeof input?.assigneeId === "string" && input.assigneeId ? input.assigneeId : null;
  if (assigneeId && !isSafeId(assigneeId)) return { ok: false, error: "Pick a team member from the list." };
  const due = typeof input?.due === "string" && ISO_DATE.test(input.due) ? input.due : null;
  const res = await runAction(() =>
    serverApi<{ title: string; assignee: string }>("/tasks", {
      method: "POST",
      body: {
        title: String(input?.title ?? ""),
        relatedTo: String(input?.relatedTo ?? ""),
        description: String(input?.description ?? "").slice(0, TASK_DESCRIPTION_MAX),
        assigneeId,
        due,
        priority: taskPriorities.includes(input?.priority) ? input.priority : "Medium",
        status: taskStatuses.includes(input?.status) ? input.status : "To do",
        checklist: cleanChecklist(input?.checklist),
      },
    }),
  );
  if (!res.ok) return res;
  refresh();
  return { ok: true, title: res.value.title, assignee: res.value.assignee };
}

/** Admins with Tasks: saves changes to a task. Reassigning it notifies the new assignee. */
export async function updateTask(taskId: string, input: TaskInput): Promise<TaskResult> {
  if (!(await authorizeAdmin("tasks"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(taskId)) return { ok: false, error: "That task wasn’t found." };
  const assigneeId = typeof input?.assigneeId === "string" && input.assigneeId ? input.assigneeId : null;
  if (assigneeId && !isSafeId(assigneeId)) return { ok: false, error: "Pick a team member from the list." };
  const due = typeof input?.due === "string" && ISO_DATE.test(input.due) ? input.due : null;
  const res = await runAction(() =>
    serverApi<{ title: string; assignee: string }>(`/tasks/${encodeURIComponent(taskId)}`, {
      method: "PATCH",
      body: {
        title: String(input?.title ?? ""),
        relatedTo: String(input?.relatedTo ?? ""),
        description: String(input?.description ?? "").slice(0, TASK_DESCRIPTION_MAX),
        assigneeId,
        due,
        priority: taskPriorities.includes(input?.priority) ? input.priority : "Medium",
        status: taskStatuses.includes(input?.status) ? input.status : "To do",
        checklist: cleanChecklist(input?.checklist),
      },
    }),
  );
  if (!res.ok) return res;
  refresh();
  return { ok: true, title: res.value.title, assignee: res.value.assignee };
}

/** Admins with Tasks: moves a task to another status (e.g. ticking it done). */
export async function setTaskStatus(taskId: string, status: TaskStatus): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!(await authorizeAdmin("tasks"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(taskId) || !taskStatuses.includes(status)) return { ok: false, error: "That task wasn’t found." };
  const res = await runAction(() => serverApi(`/tasks/${encodeURIComponent(taskId)}`, { method: "PATCH", body: { status } }));
  if (!res.ok) return res;
  refresh();
  return { ok: true };
}

/** Admins with Tasks: ticks or unticks one checklist step. */
export async function setChecklistItem(taskId: string, itemId: string, done: boolean): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!(await authorizeAdmin("tasks"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(taskId) || !isSafeId(itemId)) return { ok: false, error: "That checklist item wasn’t found." };
  const res = await runAction(() =>
    serverApi(`/tasks/${encodeURIComponent(taskId)}/checklist/${encodeURIComponent(itemId)}`, { method: "PATCH", body: { done: done === true } }),
  );
  if (!res.ok) return res;
  refresh();
  return { ok: true };
}

// ---- Comments ---------------------------------------------------------------

type CommentsResult = { ok: true; comments: TaskComment[] } | { ok: false; error: string };

/** Admins with Tasks: the task's comments, oldest first. */
export async function getTaskComments(taskId: string): Promise<CommentsResult> {
  if (!(await authorizeAdmin("tasks"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(taskId)) return { ok: false, error: "That task wasn’t found." };
  const res = await runAction(() => serverApi<TaskComment[]>(`/tasks/${encodeURIComponent(taskId)}/comments`));
  if (!res.ok) return res;
  return { ok: true, comments: res.value };
}

/**
 * Admins with Tasks: posts a comment. `form` carries `body` and up to four `images`.
 * The assignee and whoever assigned the task are notified.
 */
export async function addTaskComment(taskId: string, form: FormData): Promise<{ ok: true; comment: TaskComment } | { ok: false; error: string }> {
  if (!(await authorizeAdmin("tasks"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(taskId)) return { ok: false, error: "That task wasn’t found." };
  if (!(form instanceof FormData)) return { ok: false, error: "Something went wrong. Please try again." };

  const body = String(form.get("body") ?? "").slice(0, 2000);
  const images = form.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (!body.trim() && images.length === 0) return { ok: false, error: "Write a comment or attach an image." };
  if (images.length > MAX_COMMENT_IMAGES) return { ok: false, error: `Attach up to ${MAX_COMMENT_IMAGES} images per comment.` };
  if (images.some((f) => !f.type.startsWith("image/"))) return { ok: false, error: "Only images can be attached (PNG, JPG, GIF or WebP)." };
  if (images.some((f) => f.size > MAX_COMMENT_IMAGE_BYTES)) return { ok: false, error: "Images can be at most 10 MB each." };
  if (images.reduce((n, f) => n + f.size, 0) > MAX_COMMENT_UPLOAD_BYTES) return { ok: false, error: "Images can add up to 25 MB per comment." };

  const outgoing = new FormData();
  outgoing.set("body", body);
  for (const image of images) outgoing.append("images", image, image.name);
  const res = await runAction(() => serverApi<TaskComment>(`/tasks/${encodeURIComponent(taskId)}/comments`, { method: "POST", form: outgoing }));
  if (!res.ok) return res;
  revalidatePath(routes.admin.notifications);
  revalidatePath("/admin", "layout");
  return { ok: true, comment: res.value };
}

/** Admins with Tasks: deletes a comment (its author, or a Super Admin). */
export async function deleteTaskComment(taskId: string, commentId: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!(await authorizeAdmin("tasks"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(taskId) || !isSafeId(commentId)) return { ok: false, error: "That comment wasn’t found." };
  const res = await runAction(() => serverApi(`/tasks/${encodeURIComponent(taskId)}/comments/${encodeURIComponent(commentId)}`, { method: "DELETE" }));
  if (!res.ok) return res;
  return { ok: true };
}
