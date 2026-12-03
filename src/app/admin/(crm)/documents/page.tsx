import type { Metadata } from "next";
import { DocumentsScreen } from "@/features/operations";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Documents" };

export default async function DocumentsPage() {
  await requireSession("admin");
  return <DocumentsScreen />;
}
