import { notFound, redirect } from "next/navigation";
import { routes } from "@/config/routes";
import { requireSession } from "@/lib/auth/session";
import type { PortalScope } from "@/types/portal";
import type { ClientAccount } from "../types";
import { getClientAccount } from "./get-clients";

export type PortalAccess = {
  account: ClientAccount;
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
  return { account, scope: { clientId: account.id, basePath: routes.client.dashboard }, isAdminView: false };
}

/** An admin viewing any client's portal at /admin/clients/:id/portal. */
export async function getAdminPortalAccess(clientId: string): Promise<PortalAccess> {
  await requireSession("admin");
  const account = await getClientAccount(clientId);
  if (!account) notFound();
  return {
    account,
    scope: { clientId: account.id, basePath: routes.admin.clientPortal(account.id).dashboard },
    isAdminView: true,
  };
}
