"use server";

import { revalidatePath } from "next/cache";
import { routes } from "@/config/routes";
import { runAction, serverApi } from "@/lib/api/server";
import { authorizeAdmin, FORBIDDEN, isSafeId } from "@/lib/auth/session";
import { automationActionKinds, type Automation, type AutomationInput, type AutomationResult } from "../types";

// The CRM Server re-checks every rule (a tag needs a name, a notice needs a
// teammate, the form and people must exist).

const text = (value: unknown, max: number) => (typeof value === "string" ? value.slice(0, max) : "");
const id = (value: unknown) => (isSafeId(value) ? value : null);

function clean(input: AutomationInput) {
  const actions = Array.isArray(input?.actions) ? input.actions.slice(0, 10) : [];
  return {
    name: text(input?.name, 120),
    description: text(input?.description, 300),
    trigger: "form_submitted",
    formId: id(input?.formId),
    active: input?.active !== false,
    actions: actions.map((a) => ({
      kind: automationActionKinds.includes(a?.kind) ? a.kind : "add_tag",
      text: text(a?.text, 200),
      userId: id(a?.userId),
      days: Math.max(0, Math.min(365, Math.trunc(Number(a?.days) || 0))),
    })),
  };
}

const refresh = () => revalidatePath(routes.admin.automations);
const notFound = "That automation wasn’t found.";

/** Super Admins: adds an automation. */
export async function createAutomation(input: AutomationInput): Promise<AutomationResult> {
  if (!(await authorizeAdmin("super"))) return { ok: false, error: FORBIDDEN };
  const res = await runAction(() => serverApi<Automation>("/automations", { method: "POST", body: clean(input) }));
  if (!res.ok) return res;
  refresh();
  return { ok: true, automation: res.value };
}

/** Super Admins: saves changes to an automation. */
export async function updateAutomation(automationId: string, input: AutomationInput): Promise<AutomationResult> {
  if (!(await authorizeAdmin("super"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(automationId)) return { ok: false, error: notFound };
  const res = await runAction(() =>
    serverApi<Automation>(`/automations/${encodeURIComponent(automationId)}`, { method: "PATCH", body: clean(input) }),
  );
  if (!res.ok) return res;
  refresh();
  return { ok: true, automation: res.value };
}

/** Super Admins: turns an automation on or off. */
export async function setAutomationActive(automationId: string, active: boolean): Promise<AutomationResult> {
  if (!(await authorizeAdmin("super"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(automationId)) return { ok: false, error: notFound };
  const res = await runAction(() =>
    serverApi<Automation>(`/automations/${encodeURIComponent(automationId)}`, { method: "PATCH", body: { active: active === true } }),
  );
  if (!res.ok) return res;
  refresh();
  return { ok: true, automation: res.value };
}

/** Super Admins: deletes an automation. What it already did (tags, tasks) stays. */
export async function deleteAutomation(automationId: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!(await authorizeAdmin("super"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(automationId)) return { ok: false, error: notFound };
  const res = await runAction(() => serverApi(`/automations/${encodeURIComponent(automationId)}`, { method: "DELETE" }));
  if (!res.ok) return res;
  refresh();
  return { ok: true };
}
