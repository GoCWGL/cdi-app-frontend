"use server";

import { revalidatePath } from "next/cache";
import { routes } from "@/config/routes";
import { runAction, serverApi } from "@/lib/api/server";
import { authorizeAdmin, FORBIDDEN, isSafeId } from "@/lib/auth/session";
import { progressHealths, type ProgressHealth } from "../types";

export type SetHealthResult = { ok: true } | { ok: false; error: string };

/** Admin-only: sets a client's health, shown on Client Progress and their profile. */
export async function setClientHealth(clientId: string, health: string): Promise<SetHealthResult> {
  if (!(await authorizeAdmin("client_progress"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(clientId)) return { ok: false, error: "That record wasn’t found." };
  if (!progressHealths.includes(health as ProgressHealth)) return { ok: false, error: "Choose On track, Needs attention or At risk." };

  const res = await runAction(() =>
    serverApi(`/clients/${encodeURIComponent(String(clientId))}/health`, { method: "PUT", body: { health } }),
  );
  if (!res.ok) return res;
  revalidatePath(routes.admin.clientProgress);
  revalidatePath(routes.admin.clientProfile(clientId).overview, "layout");
  return { ok: true };
}
