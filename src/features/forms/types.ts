import type { KpiItem } from "@/components/ui/KpiGrid";

export const formStatuses = ["Draft", "Live", "Paused"] as const;
export type FormStatus = (typeof formStatuses)[number];

export const formPurposes = ["Lead capture", "Onboarding", "Event", "Survey"] as const;
export type FormPurpose = (typeof formPurposes)[number];

export const fieldTypes = [
  { value: "text", label: "Short text", icon: "edit" },
  { value: "textarea", label: "Long text", icon: "file" },
  { value: "email", label: "Email", icon: "mail" },
  { value: "phone", label: "Phone", icon: "phone" },
  { value: "number", label: "Number", icon: "barChart" },
  { value: "date", label: "Date", icon: "calendar" },
  { value: "select", label: "Dropdown", icon: "chevronDown" },
  { value: "radio", label: "Single choice", icon: "checkCircle" },
  { value: "checkboxes", label: "Multiple choice", icon: "checkSquare" },
  { value: "consent", label: "Checkbox (agree)", icon: "check" },
] as const;
export type FieldType = (typeof fieldTypes)[number]["value"];

/** Types whose answer is picked from the field's choices. */
export const choiceTypes: readonly FieldType[] = ["select", "radio", "checkboxes"];
/** Types that can fill a contact field (name, phone, company…). */
export const contactTypes: readonly FieldType[] = ["text", "email", "phone"];

/** The contact field a form field fills when someone submits ("" = kept on the submission only). */
export const contactTargets = [
  { value: "", label: "Don’t save to contact" },
  { value: "first_name", label: "First name" },
  { value: "last_name", label: "Last name" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "company", label: "Company" },
] as const;
export type ContactTarget = (typeof contactTargets)[number]["value"];

export type FormField = {
  /** The input's `name`: what the embedded form posts this answer as. */
  key: string;
  label: string;
  type: FieldType;
  required: boolean;
  mapsTo: ContactTarget;
  placeholder: string;
  /** Choices, for dropdowns. */
  options: string[];
};

export type CrmForm = {
  id: string;
  name: string;
  purpose: FormPurpose;
  status: FormStatus;
  fields: FormField[];
  /** Tags given to every contact who submits. */
  tags: string[];
  submitLabel: string;
  successMessage: string;
  /** Where people go after submitting ("" = the form's own thank-you message). */
  redirectUrl: string;
  views: number;
  submissions: number;
  lastSubmissionAt: string | null;
  createdAt: string | null;
};

export type FormInput = Omit<CrmForm, "id" | "views" | "submissions" | "lastSubmissionAt" | "createdAt">;

export type FormAnswer = { label: string; value: string };

export type FormSubmission = { id: string; who: string; email: string; form: string; when: string; answers: FormAnswer[] };

export type FormsData = { kpis: KpiItem[]; forms: CrmForm[]; submissions: FormSubmission[] };

export type FormResult = { ok: true; form: CrmForm } | { ok: false; error: string };

/** A Live form as anyone may see it, for the hosted page. */
export type PublicForm = {
  id: string;
  name: string;
  fields: Omit<FormField, "mapsTo">[];
  submitLabel: string;
  successMessage: string;
  redirectUrl: string;
};
