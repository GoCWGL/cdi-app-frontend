import type { Metadata } from "next";
import { Suspense } from "react";
import { HostedForm } from "@/features/forms/components/HostedForm";

export const metadata: Metadata = { title: "Form", robots: { index: false } };

/** A form anyone can fill in, on its own or inside an iframe on another site. */
export default function PublicFormPage({ params, searchParams }: PageProps<"/f/[formId]">) {
  return (
    <Suspense fallback={null}>
      <HostedForm params={params} searchParams={searchParams} />
    </Suspense>
  );
}
