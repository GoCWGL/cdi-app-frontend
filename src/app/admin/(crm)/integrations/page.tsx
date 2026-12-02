import type { Metadata } from "next";
import { IntegrationsScreen } from "@/features/administration";

export const metadata: Metadata = { title: "Integrations" };

export default function IntegrationsPage() {
  return <IntegrationsScreen />;
}
