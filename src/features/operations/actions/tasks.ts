"use server";

import { revalidatePath } from "next/cache";
import { routes } from "@/config/routes";
import { runAction, serverApi } from "@/lib/api/server";
import { authorizeAdmin, FORBIDDEN, isSafeId } from "@/lib/auth/session";
import { taskPriorities, taskStatuses, type TaskInput, type TaskResult, type TaskStatus } from "../types";

// The CRM Server validates every field, checks the assignee is an active team
// member and notifies them (unless they assigned the task to themselves).

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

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
        assigneeId,
        due,
        priority: taskPriorities.includes(input?.priority) ? input.priority : "Medium",
        status: taskStatuses.includes(input?.status) ? input.status : "To do",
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
