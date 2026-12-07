import { getFormSubmissions } from "../api/get-form-submissions";
import { FormSubmissionsTable } from "./FormSubmissionsTable";

/** Every submission, filterable by form, searchable and downloadable as CSV. */
export async function FormSubmissionsScreen({ formId }: { formId: string }) {
  const data = await getFormSubmissions();
  const known = data.forms.some((f) => f.id === formId);
  return <FormSubmissionsTable {...data} initialForm={known ? formId : ""} />;
}
