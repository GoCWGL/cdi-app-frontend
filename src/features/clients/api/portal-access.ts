import { notFound, redirect } from "next/navigation";
import { routes } from "@/config/routes";
import { requireSession } from "@/lib/auth/session";
import type { PortalScope } from "@/types/portal";
import type { Access } from "@/lib/auth/access";
import type { ClientAccount } from "../types";
import { getClientAccount } from "./get-clients";

export type PortalAccess = {
  account: ClientAccount;
  /** The viewer's role and features (admin views), used to hide areas they weren't assigned. */
  access: Access;
  scope: PortalScope;
  /** True when an admin is viewing the client's portal. */
  isAdminView: boolean;
};

/** The signed-in client's own portal at /client. */
export async function getOwnPortalAccess(): Promise<PortalAccess> {
  const session = await requireSession("client");
  const account = session.clientId ? await getClientAccount(session.clientId) : null;
  // A client user without a valid account can't use the portal: fail closed.
  if (!account) redirect(routes.login);
  return { account, access: {}, scope: { clientId: account.id, basePath: routes.client.dashboard }, isAdminView: false };
}

/** An admin viewing any client's portal at /admin/clients/:id/portal. */
export async function getAdminPortalAccess(clientId: string): Promise<PortalAccess> {
  const session = await requireSession("admin");
  const account = await getClientAccount(clientId);
  if (!account) notFound();
  return {
    account,
    access: { staffRole: session.staffRole, permissions: session.permissions },
    scope: { clientId: account.id, basePath: routes.admin.clientPortal(account.id).dashboard },
    isAdminView: true,
  };
}

/**
 * An admin's full profile of a client at /admin/clients/:id. Portal pages
 * render as tabs there, so their links stay inside the profile.
 */
export async function getClientProfileAccess(clientId: string): Promise<PortalAccess> {
  const access = await getAdminPortalAccess(clientId);
  return { ...access, scope: { ...access.scope, basePath: routes.admin.clientProfile(access.account.id).overview } };
}
