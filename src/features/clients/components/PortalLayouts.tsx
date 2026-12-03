import type { ReactNode } from "react";
import { getAdminPortalAccess, getOwnPortalAccess } from "../api/portal-access";
import { ClientPortalShell } from "./ClientPortalShell";

/** /client — the signed-in client's own portal. */
export function OwnPortalLayout({ children }: { children: ReactNode }) {
  return (
    <ClientPortalShell loadAccess={getOwnPortalAccess} isAdminView={false}>
      {children}
    </ClientPortalShell>
  );
}

/** /admin/clients/:id/portal — an admin viewing a client's portal. */
export function AdminPortalLayout({ params, children }: { params: Promise<{ clientId: string }>; children: ReactNode }) {
  const loadAccess = async () => getAdminPortalAccess((await params).clientId);
  return (
    <ClientPortalShell loadAccess={loadAccess} isAdminView>
      {children}
    </ClientPortalShell>
  );
}
