import type { Metadata } from "next";
import { NotificationsScreen } from "@/features/notifications";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  await requireSession("admin");
  return <NotificationsScreen />;
}
