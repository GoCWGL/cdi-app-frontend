import { serverGet } from "@/lib/api/server";
import type { CrmForm, FormAnswer, FormsData } from "../types";

type ApiSubmission = { id: string; formId: string; form: string; name: string; email: string; answers: FormAnswer[]; createdAt: string | null };

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const when = (iso: string | null) => (iso ? shortDate.format(new Date(iso)) : "—");

/** Every form and the latest submissions, from the CRM Server (Super Admins only). */
export async function getForms(): Promise<FormsData> {
  const [forms, latest] = await Promise.all([serverGet<CrmForm[]>("/forms"), serverGet<ApiSubmission[]>("/forms/submissions")]);
  const live = forms.filter((f) => f.status === "Live").length;
  const views = forms.reduce((sum, f) => sum + f.views, 0);
  const submissions = forms.reduce((sum, f) => sum + f.submissions, 0);
  return {
    kpis: [
      { label: "Live forms", value: String(live), delta: `${forms.length} total`, sub: "accepting submissions", icon: "clipboard", tone: "primary" },
      { label: "Submissions", value: submissions.toLocaleString("en-US"), delta: "—", sub: "all time", icon: "send", tone: "info" },
      {
        label: "Avg. conversion",
        value: views ? `${((submissions / views) * 100).toFixed(1)}%` : "—",
        delta: "—",
        sub: "hosted views → submits",
        icon: "trendUp",
        tone: "success",
      },
      { label: "Form views", value: views.toLocaleString("en-US"), delta: "—", sub: "hosted page & iframe", icon: "eye", tone: "violet" },
    ],
    forms,
    submissions: latest.map((s) => ({ id: s.id, who: s.name || s.email || "Someone", email: s.email, form: s.form, when: when(s.createdAt), answers: s.answers })),
  };
}

export const lastSubmissionLabel = (form: CrmForm) => (form.lastSubmissionAt ? when(form.lastSubmissionAt) : "none yet");
