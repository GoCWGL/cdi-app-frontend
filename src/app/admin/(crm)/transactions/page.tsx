import type { Metadata } from "next";
import { TransactionsScreen } from "@/features/finance";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Transactions" };

export default async function TransactionsPage() {
  await requireSession("admin");
  return <TransactionsScreen />;
}
