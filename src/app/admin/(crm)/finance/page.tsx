import type { Metadata } from "next";
import { FinanceOverviewScreen } from "@/features/finance";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Finance overview" };

export default async function FinanceOverviewPage() {
  await requireSession("admin");
  return <FinanceOverviewScreen />;
}
