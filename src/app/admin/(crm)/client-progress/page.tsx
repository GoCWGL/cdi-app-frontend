import type { Metadata } from "next";
import { ClientProgressScreen } from "@/features/client-success";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Client Progress" };

export default async function ClientProgressPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireSession("admin");
  const value = (await searchParams).import;
  return <ClientProgressScreen importFor={typeof value === "string" ? value : undefined} />;
}
