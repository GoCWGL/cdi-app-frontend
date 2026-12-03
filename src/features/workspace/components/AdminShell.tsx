import { Suspense, type ReactNode } from "react";
import { NavPlaceholder } from "@/components/layout/NavPlaceholder";
import { PageShell } from "@/components/layout/PageShell";
import { Sidebar } from "@/components/layout/Sidebar";
import { SignOutButton } from "@/features/auth";
import { requireSession } from "@/lib/auth/session";
import { initials } from "@/utils/format/text";
import { getWorkspace } from "../api/get-workspace";

/**
 * Admin portal chrome. Only the sidebar waits on the session; the page renders
 * beside it, so moving between pages never waits on the session check. Each
 * page checks the session itself (requireSession), and proxy.ts turns away
 * requests without a valid admin session before they reach the page.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <PageShell
      sidebar={
        <Suspense fallback={<NavPlaceholder variant="admin" />}>
          <AdminSidebar />
        </Suspense>
      }
    >
      {children}
    </PageShell>
  );
}

async function AdminSidebar() {
  const [session, workspace] = await Promise.all([requireSession("admin"), getWorkspace()]);
  return (
    <Sidebar
      plan={workspace.plan}
      workspace={workspace}
      user={{ name: session.name, initials: initials(session.name), role: "Administrator" }}
      accountAction={<SignOutButton variant="menu" />}
    />
  );
}
