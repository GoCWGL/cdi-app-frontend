import { Suspense, type ReactNode } from "react";
import { AdminViewBanner } from "@/components/layout/AdminViewBanner";
import { NavPlaceholder } from "@/components/layout/NavPlaceholder";
import { PageShell } from "@/components/layout/PageShell";
import { PortalNav } from "@/components/layout/PortalNav";
import { PortalTopBar } from "@/components/layout/PortalTopBar";
import { routes } from "@/config/routes";
import { getAnnouncements } from "@/features/announcements/api/get-announcements";
import { SignOutButton } from "@/features/auth";
import type { LeadsData } from "@/features/leads/types";
import { serverGetIfAllowed } from "@/lib/api/server";
import type { PortalAccess } from "../api/portal-access";

type ClientPortalShellProps = {
  /** Checks the session and loads the client; runs inside the nav's Suspense boundary. */
  loadAccess: () => Promise<PortalAccess>;
  /** True when an admin is viewing the client's portal. */
  isAdminView: boolean;
  children: ReactNode;
};

/**
 * Client portal chrome, shared by the client's own portal and the admin's
 * view of it. Admins see a banner and no sign-out (they're still in the CRM).
 * Only the parts that show the client wait on the session; the page renders
 * beside them and checks access itself.
 */
export function ClientPortalShell({ loadAccess, isAdminView, children }: ClientPortalShellProps) {
  return (
    <PageShell
      sidebar={
        <Suspense fallback={<NavPlaceholder variant="portal" />}>
          <ClientPortalNav loadAccess={loadAccess} />
        </Suspense>
      }
      topBar={
        <>
          <PortalTopBar accountAction={isAdminView ? undefined : <SignOutButton variant="labeled" />} />
          {isAdminView && (
            <Suspense fallback={null}>
              <ClientViewBanner loadAccess={loadAccess} />
            </Suspense>
          )}
        </>
      }
    >
      {children}
    </PageShell>
  );
}

async function ClientPortalNav({ loadAccess }: { loadAccess: () => Promise<PortalAccess> }) {
  const { account, scope, isAdminView } = await loadAccess();
  const id = encodeURIComponent(account.id);
  // Live counts for the menu; the leads badge is hidden for an admin without Leads.
  const [announcements, leads] = await Promise.all([getAnnouncements(account.id), serverGetIfAllowed<LeadsData>(`/clients/${id}/leads`)]);
  return (
    <PortalNav
      basePath={scope.basePath}
      client={{ name: account.displayName, initials: account.initials }}
      user={account.primaryContact}
      accountAction={isAdminView ? undefined : <SignOutButton />}
      badges={{
        announcements: announcements.announcements.filter((a) => a.unread).length,
        leads: leads?.leads.filter((l) => l.status === "New").length ?? 0,
      }}
    />
  );
}

async function ClientViewBanner({ loadAccess }: { loadAccess: () => Promise<PortalAccess> }) {
  const { account } = await loadAccess();
  return <AdminViewBanner clientName={account.businessName} backHref={routes.admin.clients} dashboardHref={routes.admin.dashboard} />;
}
