import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { KpiGrid } from "@/components/ui/KpiGrid";
import { getClients } from "@/features/clients/api/get-clients";
import { getDocuments } from "../api/get-operations";
import { DocumentsWorkspace } from "./DocumentsWorkspace";

/** Agreements, proposals and policies with e-signature status. */
export async function DocumentsScreen() {
  const [data, clients] = await Promise.all([getDocuments(), getClients()]);
  return (
    <>
      <PageHeader
        breadcrumb={["Operations", "Planning", "Documents"]}
        title="Documents"
        description="Service agreements, proposals and intake paperwork for each client. Each client sees theirs, plus shared policies, on their portal’s Documents page."
        actions={
          <>
            <Button variant="glass" icon="upload">
              Upload
            </Button>
            <Button variant="primary" icon="plus" raised>
              New document
            </Button>
          </>
        }
      />
      <KpiGrid items={data.kpis} />
      <DocumentsWorkspace documents={data.documents} templates={data.templates} clients={clients.map((c) => ({ id: c.id, name: c.businessName }))} />
    </>
  );
}
