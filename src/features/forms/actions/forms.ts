"use server";

import { revalidatePath } from "next/cache";
import { routes } from "@/config/routes";
import { runAction, serverApi } from "@/lib/api/server";
import { authorizeAdmin, FORBIDDEN, isSafeId } from "@/lib/auth/session";
import { contactTargets, fieldTypes, formPurposes, formStatuses, type CrmForm, type FormInput, type FormResult, type FormStatus } from "../types";

// The CRM Server re-checks every rule (unique input names, one field per
// contact field, Live forms need a name or email field).

const text = (value: unknown, max: number) => (typeof value === "string" ? value.slice(0, max) : "");
const oneOf = <T extends string>(value: unknown, options: readonly T[], fallback: T): T =>
  options.includes(value as T) ? (value as T) : fallback;

function clean(input: FormInput): FormInput {
  const fields = Array.isArray(input?.fields) ? input.fields.slice(0, 30) : [];
  return {
    name: text(input?.name, 120),
    purpose: oneOf(input?.purpose, formPurposes, "Lead capture"),
    status: oneOf(input?.status, formStatuses, "Draft"),
    fields: fields.map((f) => ({
      key: text(f?.key, 48),
      label: text(f?.label, 80),
      type: oneOf(f?.type, fieldTypes.map((t) => t.value), "text"),
      required: f?.required === true,
      mapsTo: oneOf(f?.mapsTo, contactTargets.map((t) => t.value), ""),
      placeholder: text(f?.placeholder, 80),
      options: Array.isArray(f?.options) ? f.options.slice(0, 30).map((o) => text(o, 200)).filter(Boolean) : [],
    })),
    tags: Array.isArray(input?.tags) ? input.tags.slice(0, 10).map((t) => text(t, 40)).filter(Boolean) : [],
    submitLabel: text(input?.submitLabel, 40),
    successMessage: text(input?.successMessage, 300),
    redirectUrl: text(input?.redirectUrl, 500),
  };
}

function refresh() {
  revalidatePath(routes.admin.forms);
  revalidatePath(routes.admin.formSubmissions);
  revalidatePath(routes.admin.contacts);
}

/** Super Admins: adds a form. */
export async function createForm(input: FormInput): Promise<FormResult> {
  if (!(await authorizeAdmin("super"))) return { ok: false, error: FORBIDDEN };
  const res = await runAction(() => serverApi<CrmForm>("/forms", { method: "POST", body: clean(input) }));
  if (!res.ok) return res;
  refresh();
  return { ok: true, form: res.value };
}

/** Super Admins: saves changes to a form. */
export async function updateForm(formId: string, input: FormInput): Promise<FormResult> {
  if (!(await authorizeAdmin("super"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(formId)) return { ok: false, error: "That form wasn’t found." };
  const res = await runAction(() => serverApi<CrmForm>(`/forms/${encodeURIComponent(formId)}`, { method: "PATCH", body: clean(input) }));
  if (!res.ok) return res;
  refresh();
  return { ok: true, form: res.value };
}

/** Super Admins: publishes, pauses or un-publishes a form. */
export async function setFormStatus(formId: string, status: FormStatus): Promise<FormResult> {
  if (!(await authorizeAdmin("super"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(formId) || !formStatuses.includes(status)) return { ok: false, error: "That form wasn’t found." };
  const res = await runAction(() => serverApi<CrmForm>(`/forms/${encodeURIComponent(formId)}`, { method: "PATCH", body: { status } }));
  if (!res.ok) return res;
  refresh();
  return { ok: true, form: res.value };
}

/** Super Admins: deletes a form and its submission log. Contacts it created stay. */
export async function deleteForm(formId: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!(await authorizeAdmin("super"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(formId)) return { ok: false, error: "That form wasn’t found." };
  const res = await runAction(() => serverApi(`/forms/${encodeURIComponent(formId)}`, { method: "DELETE" }));
  if (!res.ok) return res;
  refresh();
  return { ok: true };
}
