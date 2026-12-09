import { Suspense, type ReactNode } from "react";
import { NavPlaceholder } from "@/components/layout/NavPlaceholder";
import { PageShell } from "@/components/layout/PageShell";
import { Sidebar } from "@/components/layout/Sidebar";
import { SignOutButton } from "@/features/auth";
import { getUnreadNotificationCount, TaskAlerts } from "@/features/notifications";
import { getTasksIfAllowed } from "@/features/operations/api/get-operations";
import { routes } from "@/config/routes";
import { can } from "@/lib/auth/access";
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
  // Open tasks for the Tasks badge; none for an admin without Tasks.
  const [tasks, unread] = await Promise.all([can(session, "tasks") ? getTasksIfAllowed() : null, getUnreadNotificationCount()]);
  const openTasks = tasks?.tasks.filter((t) => t.status !== "Done").length ?? 0;
  return (
    <>
    <TaskAlerts />
    <Sidebar
      plan={workspace.plan}
      workspace={workspace}
      user={{ name: session.name, initials: initials(session.name), role: session.staffRole ?? "Admin" }}
      access={session}
      accountAction={<SignOutButton variant="menu" />}
      badges={{ [routes.admin.tasks]: openTasks, [routes.admin.notifications]: unread }}
    />
    </>
  );
}
