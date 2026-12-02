import type { ReactNode } from "react";
import { AdminViewBanner } from "@/components/layout/AdminViewBanner";
import { PageShell } from "@/components/layout/PageShell";
import { PortalNav } from "@/components/layout/PortalNav";
import { PortalTopBar } from "@/components/layout/PortalTopBar";
import { routes } from "@/config/routes";
import { SignOutButton } from "@/features/auth";
import type { PortalAccess } from "../api/portal-access";

/**
 * Client portal chrome, shared by the client's own portal and the admin's
 * view of it. Admins see a banner and no sign-out (they're still in the CRM).
 */
export function ClientPortalShell({ access, children }: { access: PortalAccess; children: ReactNode }) {
  const { account, scope, isAdminView } = access;
  return (
    <PageShell
      sidebar={
        <PortalNav
          basePath={scope.basePath}
          client={{ name: account.displayName, initials: account.initials }}
          user={account.primaryContact}
          accountAction={isAdminView ? undefined : <SignOutButton />}
        />
      }
      topBar={
        <>
          <PortalTopBar accountAction={isAdminView ? undefined : <SignOutButton variant="labeled" />} />
          {isAdminView && (
            <AdminViewBanner
              clientName={account.businessName}
              backHref={routes.admin.clients}
              dashboardHref={routes.admin.dashboard}
            />
          )}
        </>
      }
    >
      {children}
    </PageShell>
  );
}
