import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { addClient } from "@/features/clients/actions/clients";
import { planOptions } from "@/features/clients/lib/plan-options";
import { getPackages } from "@/features/finance/api/get-finance";
import { getTags } from "@/features/operations/api/get-operations";
import { importContacts } from "../actions/import-contacts";
import { getContacts } from "../api/get-contacts";
import { ContactImportButton } from "./ContactImportButton";
import { ContactsWorkspace } from "./ContactsWorkspace";

/** Contacts list page. Server Component; the table and profile are interactive. */
export async function ContactsScreen() {
  const [data, packages, tags] = await Promise.all([getContacts(), getPackages(), getTags()]);
  return (
    <>
      <PageHeader
        breadcrumb={["Clients", "Contacts"]}
        title="Contacts"
        description="One record per person. Leads, clients and students are lifecycle stages of the same contact."
        actions={
          <>
            <ContactImportButton onImport={importContacts} existingTags={tags.tags.map((t) => t.name)} />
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
