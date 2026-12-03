import type { Metadata } from "next";
import { ContactsScreen } from "@/features/contacts";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Contacts" };

export default async function ContactsPage() {
  await requireSession("admin");
  return <ContactsScreen />;
}
