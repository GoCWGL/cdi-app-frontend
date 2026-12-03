import type { Metadata } from "next";
import { ClientOverviewScreen, getClientProfileAccess } from "@/features/clients";

export const metadata: Metadata = { title: "Client profile" };

export default async function Page({ params }: PageProps<"/admin/clients/[clientId]">) {
  return <ClientOverviewScreen access={await getClientProfileAccess((await params).clientId)} />;
}
