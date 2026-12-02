import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { KpiGrid } from "@/components/ui/KpiGrid";
import { getDocuments } from "../api/get-operations";
import { DocumentsWorkspace } from "./DocumentsWorkspace";

/** Agreements, proposals and policies with e-signature status. */
export async function DocumentsScreen() {
  const data = await getDocuments();
  return (
    <>
      <PageHeader
        breadcrumb={["Operations", "Documents"]}
        title="Documents"
        description="Proposals, coaching agreements and intake paperwork, sent for e-signature and tracked to the finish."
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
      <DocumentsWorkspace documents={data.documents} templates={data.templates} />
    </>
  );
}
