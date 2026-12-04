"use server";

import { revalidatePath } from "next/cache";
import { routes } from "@/config/routes";
import { getClientAccount } from "@/features/clients/api/get-clients";
import { requireSession } from "@/lib/auth/session";
import { setHealth } from "../api/health-store";
import { progressHealths, type ProgressHealth } from "../types";

export type SetHealthResult = { ok: true } | { ok: false; error: string };

/** Admin-only: sets a client's health, shown on Client Progress and their profile. */
export async function setClientHealth(clientId: string, health: string): Promise<SetHealthResult> {
  await requireSession("admin");
  if (!progressHealths.includes(health as ProgressHealth)) return { ok: false, error: "Choose On track, Needs attention or At risk." };
  if (!(await getClientAccount(clientId))) return { ok: false, error: "This client no longer exists." };

  setHealth(clientId, health as ProgressHealth);
  revalidatePath(routes.admin.clientProgress);
  revalidatePath(routes.admin.clientProfile(clientId).overview, "layout");
  return { ok: true };
}
