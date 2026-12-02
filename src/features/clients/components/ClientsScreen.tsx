import { PageHeader } from "@/components/layout/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { avatarTone } from "@/components/ui/tone";
import { Table } from "@/components/ui/Table";
import { routes } from "@/config/routes";
import { getClients } from "../api/get-clients";
import styles from "./ClientsScreen.module.scss";

/** Admin list of client accounts, each with a link to view their portal. */
export async function ClientsScreen() {
  const clients = await getClients();
  return (
    <>
      <PageHeader
        breadcrumb={["Clients", "Client portals"]}
        title="Clients"
        description="Every client business and their portal. Open a portal to see it exactly as the client does."
      />
      <Card padding="xs" className="u-rise u-delay-2">
        <Table minWidth={760}>
          <thead>
            <tr>
              <th>Client</th>
              <th>Primary contact</th>
              <th>Plan</th>
              <th>Offices</th>
              <th>Leads this month</th>
              <th>Status</th>
              <th>
                <span className="sr-only">Portal</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {clients.map((client, i) => (
              <tr key={client.id} className={styles.row}>
                <td>
                  <span className={styles.client}>
                    <Avatar name={client.businessName} initials={client.initials} tone={avatarTone(i + 4)} size="lg" />
                    <span className={styles.stack}>
                      <span className={styles.name}>{client.businessName}</span>
                      <span className={styles.sub}>{client.id}</span>
                    </span>
                  </span>
                </td>
                <td>
                  <span className={styles.stack}>
                    <span>{client.primaryContact.name}</span>
                    <span className={styles.sub}>{client.primaryContact.email}</span>
                  </span>
                </td>
                <td>{client.plan}</td>
                <td>{client.offices}</td>
                <td className={styles.strong}>{client.leadsThisMonth}</td>
                <td>
                  <Badge tone={client.status === "Active" ? "success" : "warning"}>{client.status}</Badge>
                </td>
                <td className={styles.action}>
                  <Button href={routes.admin.clientPortal(client.id).dashboard} size="sm" icon="eye">
                    View portal
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
