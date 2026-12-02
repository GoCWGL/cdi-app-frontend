import { Suspense } from "react";
import { LoadingShell } from "@/components/layout/LoadingShell";
import { AdminPortalLayout } from "@/features/clients";

// An admin viewing a client's portal exactly as the client sees it.
export default function AdminClientPortalLayout({ children, params }: LayoutProps<"/admin/clients/[clientId]/portal">) {
  return (
    <Suspense fallback={<LoadingShell />}>
      <AdminPortalLayout params={params}>{children}</AdminPortalLayout>
    </Suspense>
  );
}
