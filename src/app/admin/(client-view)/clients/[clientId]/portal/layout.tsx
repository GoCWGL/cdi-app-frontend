import { AdminPortalLayout } from "@/features/clients";

// An admin viewing a client's portal exactly as the client sees it. The nav and
// banner check the session inside their own Suspense boundaries; each page
// checks access too.
export default function AdminClientPortalLayout({ children, params }: LayoutProps<"/admin/clients/[clientId]/portal">) {
  return <AdminPortalLayout params={params}>{children}</AdminPortalLayout>;
}
