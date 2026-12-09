import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { KpiGrid } from "@/components/ui/KpiGrid";
import { getClients } from "@/features/clients/api/get-clients";
import { createInvoice } from "../actions/invoices";
import { getInvoices, getPackages } from "../api/get-finance";
import { getPaymentSetup } from "../lib/payment-setup";
import { InvoiceTable } from "./InvoiceTable";
import { NewInvoiceButton } from "./NewInvoiceButton";

/** Bills to client practices and their payment status. */
export async function InvoicesScreen() {
  const [data, clients, products, payments] = await Promise.all([getInvoices(), getClients(), getPackages(), getPaymentSetup()]);
  const billable = clients
    .filter((c) => c.status !== "Inactive")
    .map((c) => ({ id: c.id, name: c.businessName, planId: c.planId }))
    .sort((a, b) => a.name.localeCompare(b.name));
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
            <NewInvoiceButton clients={billable} products={products} stripeConnected={payments.stripeConnected} onCreate={createInvoice} />
          </>
        }
      />
      <KpiGrid items={data.kpis} />
      <InvoiceTable invoices={data.invoices} />
    </>
  );
}
