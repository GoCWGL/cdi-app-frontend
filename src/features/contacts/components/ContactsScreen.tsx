import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { getContacts } from "../api/get-contacts";
import { ContactsWorkspace } from "./ContactsWorkspace";

/** Contacts list page. Server Component; the table and profile are interactive. */
export async function ContactsScreen() {
  const data = await getContacts();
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
      <ContactsWorkspace views={data.views} contacts={data.contacts} total={data.total} />
    </>
  );
}
