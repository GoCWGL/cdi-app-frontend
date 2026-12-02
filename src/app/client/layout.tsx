import { Suspense } from "react";
import { LoadingShell } from "@/components/layout/LoadingShell";
import { OwnPortalLayout } from "@/features/clients";

// Client portal: the signed-in client's own portal.
export default function ClientLayout({ children }: LayoutProps<"/client">) {
  return (
    <Suspense fallback={<LoadingShell />}>
      <OwnPortalLayout>{children}</OwnPortalLayout>
    </Suspense>
  );
}
