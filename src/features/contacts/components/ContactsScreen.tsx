import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { addClient } from "@/features/clients/actions/clients";
import { planOptions } from "@/features/clients/lib/plan-options";
import { getPackages } from "@/features/finance/api/get-finance";
import { getContacts } from "../api/get-contacts";
import { ContactsWorkspace } from "./ContactsWorkspace";

/** Contacts list page. Server Component; the table and profile are interactive. */
export async function ContactsScreen() {
  const [data, packages] = await Promise.all([getContacts(), getPackages()]);
  return (
    <>
      <PageHeader
        breadcrumb={["CRM", "Contacts"]}
        title="Contacts"
        description="One record per person. Leads, clients and students are lifecycle stages of the same contact."
        actions={
          <>
            <Button variant="glass">Import</Button>
            <Button variant="glass">Export</Button>
            <Button variant="primary" icon="plus" raised>
              Add contact
            </Button>
          </>
        }
      />
      <ContactsWorkspace
        views={data.views}
        contacts={data.contacts}
        total={data.total}
        plans={planOptions(packages)}
        onAddClient={addClient}
      />
    </>
  );
}
