import type { ReactNode } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import type { PortalScope } from "@/types/portal";
import { getLeads } from "../api/get-leads";
import { ClientLeadsPanel } from "./ClientLeadsPanel";
import { LeadsAutoRefresh } from "./LeadsAutoRefresh";
import { LeadsWorkspace } from "./LeadsWorkspace";

type LeadsScreenProps = {
  scope: PortalScope;
  /**
   * Set on an admin's full profile of the client: shows the admin Leads panel with this
   * action (e.g. Add leads) instead of the client's page and its "Request a callback list".
   */
  adminAction?: ReactNode;
};

/** Client portal leads page; an admin's profile of the client reuses it with its own action. */
export async function LeadsScreen({ scope, adminAction }: LeadsScreenProps) {
  const data = await getLeads(scope.clientId);
  if (adminAction) {
    return (
      <>
        <ClientLeadsPanel {...data} action={adminAction} />
        <LeadsAutoRefresh />
      </>
    );
  }
  return (
    <>
      <PageHeader
        title="Leads"
        description="Every lead our team captures and follows up for you, updated daily."
        actions={
          <>
            <Button variant="glass" icon="download">
              Export CSV
            </Button>
            <Button variant="primary" icon="phone" raised>
              Request a callback list
            </Button>
          </>
        }
      />
      <LeadsWorkspace {...data} />
      <LeadsAutoRefresh />
    </>
  );
}
