import type { Metadata } from "next";
import { PipelineScreen } from "@/features/pipeline";

export const metadata: Metadata = { title: "Sales Pipeline" };

export default function PipelinePage() {
  return <PipelineScreen />;
}
