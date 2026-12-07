import { serverGet } from "@/lib/api/server";
import type { CrmForm, FormAnswer } from "../types";

type ApiSubmission = { id: string; formId: string; form: string; name: string; email: string; contactId: string | null; answers: FormAnswer[]; createdAt: string | null };

export type SubmissionRow = {
  id: string;
  formId: string;
  form: string;
  who: string;
  email: string;
  at: string | null;
  answers: Record<string, string>;
};
export type FormSubmissionsData = { forms: CrmForm[]; rows: SubmissionRow[] };

/** The newest submissions across every form; the page filters them by form. */
export async function getFormSubmissions(): Promise<FormSubmissionsData> {
  const [forms, list] = await Promise.all([serverGet<CrmForm[]>("/forms"), serverGet<ApiSubmission[]>("/forms/submissions?limit=1000")]);
  return {
    forms,
    rows: list.map((s) => ({
      id: s.id,
      formId: s.formId,
      form: s.form,
      who: s.name || s.email || "Someone",
      email: s.email,
      at: s.createdAt,
      answers: Object.fromEntries(s.answers.map((a) => [a.label, a.value])),
    })),
  };
}
