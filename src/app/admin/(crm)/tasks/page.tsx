import type { Metadata } from "next";
import { TasksScreen } from "@/features/operations";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Tasks" };

export default async function TasksPage() {
  await requireSession("admin");
  return <TasksScreen />;
}
