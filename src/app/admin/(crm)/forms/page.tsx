import type { Metadata } from "next";
import { FormsScreen } from "@/features/forms";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Forms" };

export default async function FormsPage() {
  await requireSession("admin");
  return <FormsScreen />;
}
