import { ClientProfileLayout } from "@/features/clients";

// An admin's full profile of one client: overview, then every client portal page as a tab.
export default function Layout({ children, params }: LayoutProps<"/admin/clients/[clientId]">) {
  return <ClientProfileLayout params={params}>{children}</ClientProfileLayout>;
}
