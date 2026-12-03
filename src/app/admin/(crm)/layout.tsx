import { AdminShell } from "@/features/workspace";

// Admin portal (Champion Dentists & Doctors staff). The sidebar checks the session
// inside its own Suspense boundary; each page checks it too.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <AdminShell>{children}</AdminShell>;
}
