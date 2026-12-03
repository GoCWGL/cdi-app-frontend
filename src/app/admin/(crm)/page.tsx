import type { Metadata } from "next";
import { DashboardScreen } from "@/features/dashboard";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  await requireSession("admin");
  return <DashboardScreen />;
}
