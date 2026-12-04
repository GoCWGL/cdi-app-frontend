import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { avatarTone, type Tone } from "@/components/ui/tone";
import { Table } from "@/components/ui/Table";
import { routes } from "@/config/routes";
import {
  getPackages,
  getPaidByClient,
} from "@/features/finance/api/get-finance";
import { today } from "@/lib/time/today";
import { formatCurrency } from "@/utils/format/currency";
import { planOptions } from "../lib/plan-options";
import { addClient, updateClient } from "../actions/clients";
import { getClients } from "../api/get-clients";
import { contractStatus } from "../lib/contract";
import { ClientsHeader } from "./ClientsHeader";
import { EditClientButton } from "./EditClientButton";
import type { ClientAccount, ClientStatus } from "../types";
import styles from "./ClientsScreen.module.scss";

/**
 * Admin list of client accounts. A client's name opens their full profile,
 * where the admin views their portal and emails their portal login.
 */
const statusTone: Record<ClientStatus, Tone> = { Onboarding: "warning", Active: "success", Inactive: "neutral" };

export async function ClientsScreen() {
  const [clients, packages, paid, now] = await Promise.all([
    getClients(),
    getPackages(),
    getPaidByClient(),
    today(),
  ]);
  const plans = planOptions(packages);
  return (
    <>
      <ClientsHeader plans={plans} onAdd={addClient} />
      <Card padding="xs" className="u-rise u-delay-2">
        <Table minWidth={1080}>
          <thead>
            <tr>
              <th>Client</th>
              <th>Primary contact</th>
              <th>Plan</th>
              <th>Total leads</th>
              <th>Total paid</th>
              <th>Contract</th>
              <th>Status</th>
              <th>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {clients.map((client, i) => (
              <tr key={client.id} className={styles.row}>
                <td>
                  <span className={styles.client}>
                    <Avatar
                      name={client.businessName}
                      initials={client.initials}
                      tone={avatarTone(i + 4)}
                      size="lg"
                    />
                    <span className={styles.stack}>
                      <Link href={routes.admin.clientProfile(client.id).overview} className={styles.nameLink}>
                        {client.businessName}
                      </Link>
                      <span className={styles.sub}>{client.displayName}</span>
                    </span>
                  </span>
                </td>
                <td>
                  <span className={styles.stack}>
                    <span>
                      {client.primaryContact.name}
                      <span className={styles.sub}>
                        {" "}
                        · {client.primaryContact.role}
                      </span>
                    </span>
                    <span className={styles.sub}>
                      {client.primaryContact.email}
                    </span>
                  </span>
                </td>
                <td>{client.plan}</td>
                <td className={styles.strong}>{client.totalLeads}</td>
                <td>
                  <span className={styles.stack}>
                    <span className={styles.strong}>
                      {formatCurrency(paid.get(client.id)?.paid ?? 0)}
                    </span>
                    {(paid.get(client.id)?.pending ?? 0) > 0 && (
                      <span className={styles.sub}>
                        {formatCurrency(paid.get(client.id)!.pending)} pending
                      </span>
                    )}
                  </span>
                </td>
                <td>
                  <ContractCell contract={client.contract} now={now} />
                </td>
                <td>
                  <Badge
                    tone={statusTone[client.status]}
                  >
                    {client.status}
                  </Badge>
                </td>
                <td className={styles.action}>
                  <span className={styles.actions}>
                    <EditClientButton
                      client={client}
                      plans={plans}
                      onUpdate={updateClient}
                    />
                    <Button href={routes.admin.clientProfile(client.id).overview} size="sm" icon="arrowRight" aria-label={`View ${client.businessName} profile`}>
                      View profile
                    </Button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </>
  );
}

/** Months left on the contract, with its length and dates underneath. */
function ContractCell({ contract, now }: { contract: ClientAccount["contract"]; now: Date }) {
  const status = contract && contractStatus(contract, now);
  if (!status) return <span className={styles.sub}>No contract</span>;
  const headline = status.notStarted
    ? `Starts ${status.startLabel}`
    : status.remaining === 0
      ? "Ended"
      : `${status.remaining} month${status.remaining === 1 ? "" : "s"} left`;
  return (
    <span className={styles.stack}>
      <span className={styles.strong}>{headline}</span>
      <span className={styles.sub}>
        {status.total}-month · {status.startLabel} – {status.endLabel}
      </span>
    </span>
  );
}
