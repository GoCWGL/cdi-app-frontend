import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { KpiGrid } from "@/components/ui/KpiGrid";
import { getInvoices } from "../api/get-finance";
import { InvoiceTable } from "./InvoiceTable";

/** Bills to client practices and their payment status. */
export async function InvoicesScreen() {
  const data = await getInvoices();
  return (
    <>
      <PageHeader
        breadcrumb={["Operations", "Finance", "Invoices"]}
        title="Invoices"
        description="Monthly package billing, event fees and one-off work for every practice, with reminders on anything overdue."
        actions={
          <>
            <Button variant="glass" icon="download">
              Export
            </Button>
            <Button variant="primary" icon="plus" raised>
              New invoice
            </Button>
          </>
        }
      />
      <KpiGrid items={data.kpis} />
      <InvoiceTable invoices={data.invoices} />
    </>
  );
}
