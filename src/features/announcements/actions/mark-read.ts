"use server";

import { revalidatePath } from "next/cache";
import { runAction, serverApi } from "@/lib/api/server";
import { getSession } from "@/lib/auth/session";

export type MarkReadResult = { ok: true } | { ok: false; error: string };

/** Client-only: marks announcements read for the signed-in client. An admin viewing a portal can't. */
export async function markAnnouncementsRead(ids: string[]): Promise<MarkReadResult> {
  const session = await getSession();
  if (session?.role !== "client" || !session.clientId) return { ok: false, error: "Only the client can mark announcements as read." };
  const clean = Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string" && id.length <= 200).slice(0, 500) : [];
  if (clean.length === 0) return { ok: true };
  const res = await runAction(() =>
    serverApi(`/clients/${encodeURIComponent(session.clientId!)}/announcements/read`, { method: "POST", body: { ids: clean } }),
  );
  if (!res.ok) return res;
  revalidatePath("/client", "layout");
  return { ok: true };
}
