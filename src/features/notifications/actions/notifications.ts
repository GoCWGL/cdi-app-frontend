"use server";

import { revalidatePath } from "next/cache";
import { routes } from "@/config/routes";
import { runAction, serverApi, serverGet } from "@/lib/api/server";
import { isSafeId, requireSession } from "@/lib/auth/session";
import type { Inbox } from "../types";

// Every admin reads their own notices; the CRM Server only ever touches the caller's.

function refresh() {
  revalidatePath(routes.admin.notifications);
  // The unread badges in the sidebar and on the dashboard.
  revalidatePath("/admin", "layout");
}

export async function markNotificationRead(id: string): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireSession("admin");
  if (!isSafeId(id)) return { ok: false, error: "That notification wasn’t found." };
  const res = await runAction(() => serverApi(`/notifications/${encodeURIComponent(id)}/read`, { method: "POST" }));
  if (!res.ok) return res;
  refresh();
  return { ok: true };
}

export async function markAllNotificationsRead(): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireSession("admin");
  const res = await runAction(() => serverApi("/notifications/read-all", { method: "POST" }));
  if (!res.ok) return res;
  refresh();
  return { ok: true };
}

/** A new-task notice, as the live alert shows it. */
export type TaskNotice = { id: string; title: string; body: string; link: string; actorName: string };

/**
 * The signed-in admin's unread task notices (newest first) and unread count, for the
 * live alert that tells them about new work without a reload. null if the CRM Server can't say.
 */
export async function checkTaskNotices(): Promise<{ unread: number; tasks: TaskNotice[] } | null> {
  await requireSession("admin");
  try {
    const inbox = await serverGet<Inbox>("/notifications");
    const tasks = inbox.items
      .filter((n) => !n.read && n.kind === "task_assigned")
      .slice(0, 10)
      .map(({ id, title, body, link, actorName }) => ({ id, title, body, link, actorName }));
    return { unread: inbox.unread, tasks };
  } catch {
    return null;
  }
}
