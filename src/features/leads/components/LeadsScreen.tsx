import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import type { PortalScope } from "@/types/portal";
import { getLeads } from "../api/get-leads";
import { LeadsAutoRefresh } from "./LeadsAutoRefresh";
import { LeadsWorkspace } from "./LeadsWorkspace";

/** Client portal leads page. */
export async function LeadsScreen({ scope }: { scope: PortalScope }) {
  const data = await getLeads(scope.clientId);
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
