"use server";

import { revalidatePath } from "next/cache";
import { routes } from "@/config/routes";
import { runAction, serverApi } from "@/lib/api/server";
import { isSafeId, requireSession } from "@/lib/auth/session";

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
