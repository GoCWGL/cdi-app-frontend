import type { Metadata } from "next";
import { MessagesScreen } from "@/features/marketing";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "SMS & Communications" };

export default async function MessagesPage() {
  await requireSession("admin");
  return <MessagesScreen />;
}
