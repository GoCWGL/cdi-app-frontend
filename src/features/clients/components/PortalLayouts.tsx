import type { ReactNode } from "react";
import { getAdminPortalAccess, getOwnPortalAccess } from "../api/portal-access";
import { ClientPortalShell } from "./ClientPortalShell";

/** /client — the signed-in client's own portal. */
export async function OwnPortalLayout({ children }: { children: ReactNode }) {
  return <ClientPortalShell access={await getOwnPortalAccess()}>{children}</ClientPortalShell>;
}

/** /admin/clients/:id/portal — an admin viewing a client's portal. */
export async function AdminPortalLayout({ params, children }: { params: Promise<{ clientId: string }>; children: ReactNode }) {
  const { clientId } = await params;
  return <ClientPortalShell access={await getAdminPortalAccess(clientId)}>{children}</ClientPortalShell>;
}
