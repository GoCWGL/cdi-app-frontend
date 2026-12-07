import type { Metadata } from "next";
import { FormSubmissionsScreen } from "@/features/forms";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Form submissions" };

export default async function FormSubmissionsPage({ searchParams }: PageProps<"/admin/forms/submissions">) {
  await requireSession("admin");
  const { form } = await searchParams;
  return <FormSubmissionsScreen formId={typeof form === "string" ? form : ""} />;
}
