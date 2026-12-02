import type { Metadata } from "next";
import { AutomationsScreen } from "@/features/marketing";

export const metadata: Metadata = { title: "Automations" };

export default function AutomationsPage() {
  return <AutomationsScreen />;
}
