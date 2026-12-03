import { PageHeader } from "@/components/layout/PageHeader";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { getClients } from "@/features/clients";
import { importLeads } from "@/features/leads";
import { getClientProgress } from "../api/get-client-success";
import { ProgressWorkspace } from "./ProgressWorkspace";

type ClientProgressScreenProps = {
  /** From ?import=: "1" opens the import panel, a client id also preselects that client. */
  importFor?: string;
};

/** Monthly outreach results per practice, plus importing leads into a client's portal. */
export async function ClientProgressScreen({ importFor }: ClientProgressScreenProps) {
  const [data, clients] = await Promise.all([getClientProgress(), getClients()]);
  const clientOptions = clients.map((c) => ({ id: c.id, name: c.businessName }));
  const initialImport = importFor === undefined ? null : clientOptions.some((c) => c.id === importFor) ? importFor : "";

  return (
    <>
      <PageHeader
        breadcrumb={["Business", "Client Progress"]}
        title="Client Progress"
        eyebrow={data.monthLabel}
        description="Community events, referral partners, marketing assets and the leads they produce for each practice."
      />

      <KpiStrip items={data.kpis} />

      <ProgressWorkspace rows={data.clients} clients={clientOptions} initialImport={initialImport} onImport={importLeads} />
    </>
  );
}
