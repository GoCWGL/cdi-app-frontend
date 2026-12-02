import type { ReactNode } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { Sidebar } from "@/components/layout/Sidebar";
import { SignOutButton } from "@/features/auth";
import { requireSession } from "@/lib/auth/session";
import { initials } from "@/utils/format/text";
import { getWorkspace } from "../api/get-workspace";

/** Admin portal chrome. Only signed-in admins get past requireSession. */
export async function AdminShell({ children }: { children: ReactNode }) {
  const session = await requireSession("admin");
  const workspace = await getWorkspace();
  return (
    <PageShell
      sidebar={
        <Sidebar
          plan={workspace.plan}
          workspace={workspace}
          user={{ name: session.name, initials: initials(session.name), role: "Administrator" }}
          accountAction={<SignOutButton variant="menu" />}
        />
      }
    >
      {children}
    </PageShell>
  );
}
