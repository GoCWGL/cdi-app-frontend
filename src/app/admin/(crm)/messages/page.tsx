import type { Metadata } from "next";
import { MessagesScreen } from "@/features/marketing";

export const metadata: Metadata = { title: "SMS & Communications" };

export default function MessagesPage() {
  return <MessagesScreen />;
}
