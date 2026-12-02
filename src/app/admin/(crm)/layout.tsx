import { Suspense } from "react";
import { LoadingShell } from "@/components/layout/LoadingShell";
import { AdminShell } from "@/features/workspace";

// Admin portal (Champion Dentists & Doctors staff). The session check reads cookies, so it
// renders inside Suspense with a static loading shell.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<LoadingShell />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
