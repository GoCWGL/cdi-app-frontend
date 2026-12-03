import type { Metadata } from "next";
import { PipelineScreen } from "@/features/pipeline";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Sales Pipeline" };

export default async function PipelinePage() {
  await requireSession("admin");
  return <PipelineScreen />;
}
