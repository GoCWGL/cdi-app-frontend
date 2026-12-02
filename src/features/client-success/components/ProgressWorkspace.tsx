"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Table } from "@/components/ui/Table";
import { avatarTone, type Tone } from "@/components/ui/tone";
import { routes } from "@/config/routes";
import type { LeadImportResult, LeadImportRow } from "@/features/leads";
import type { ClientProgressRow, ProgressHealth } from "../types";
import { LeadImportPanel, type ClientOption } from "./LeadImportPanel";
import styles from "./ProgressWorkspace.module.scss";

const healthTone: Record<ProgressHealth, Tone> = { "On track": "success", "Needs attention": "warning", "At risk": "danger" };

type ProgressWorkspaceProps = {
  rows: ClientProgressRow[];
  clients: ClientOption[];
  /** null: import panel closed. "": open with no client chosen. Otherwise the client id. */
  initialImport: string | null;
  onImport: (clientId: string, rows: LeadImportRow[]) => Promise<LeadImportResult>;
};

/** Per-practice outreach table; each row can open the lead import for that client. */
export function ProgressWorkspace({ rows, clients, initialImport, onImport }: ProgressWorkspaceProps) {
  const [importFor, setImportFor] = useState<string | null>(initialImport);

  return (
    <>
      {importFor !== null ? (
        <LeadImportPanel key={importFor} clients={clients} initialClientId={importFor} onImport={onImport} onClose={() => setImportFor(null)} />
      ) : (
        <Card padding="sm" className={`${styles.importCta} u-rise u-delay-2`}>
          <span className={styles.importText}>
            <span className={styles.importTitle}>Hand off new leads</span>
            <span className={styles.importSub}>Import a list from an event or referral partner. It appears on the client’s portal Leads page right away.</span>
          </span>
          <Button variant="primary" icon="upload" raised onClick={() => setImportFor("")}>
            Import leads
          </Button>
        </Card>
      )}

      <Card padding="xs" className="u-rise u-delay-3">
        <div className={styles.tableHead}>
          <CardHeader title="Practices" subtitle="This month’s outreach and lead results" />
        </div>
        <Table minWidth={900}>
          <thead>
            <tr>
              <th>Practice</th>
              <th>Events</th>
              <th>Relationships</th>
              <th>Assets</th>
              <th>Leads vs goal</th>
              <th>Converted</th>
              <th>Health</th>
              <th>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c, i) => {
              const leadPct = c.leadGoal ? Math.round((c.leads / c.leadGoal) * 100) : 0;
              const conversion = c.leads ? Math.round((c.converted / c.leads) * 100) : 0;
              return (
                <tr key={c.clientId} className={styles.row}>
                  <td>
                    <span className={styles.person}>
                      <Avatar name={c.practice} tone={avatarTone(i)} size="md" />
                      <span className={styles.stack}>
                        <span className={styles.strong}>{c.practice}</span>
                        <span className={styles.sub}>
                          {c.specialty} · {c.owner}
                        </span>
                      </span>
                    </span>
                  </td>
                  <td>
                    <span className={styles.dots} aria-label={`${c.eventsDone} of ${c.eventsTarget} events attended`}>
                      {Array.from({ length: c.eventsTarget }, (_, g) => (
                        <span key={g} aria-hidden="true" className={g < c.eventsDone ? styles.dotOn : styles.dot} />
                      ))}
                      <span className={styles.dotsLabel} aria-hidden="true">
                        {c.eventsDone}/{c.eventsTarget}
                      </span>
                    </span>
                  </td>
                  <td>
                    <span className={styles.stack}>
                      <span className={styles.strong}>
                        {c.referralPartners} partners
                        {c.newPartners > 0 && <span className={styles.new}> +{c.newPartners}</span>}
                      </span>
                      <span className={styles.sub}>{c.providerRelationships} local providers</span>
                    </span>
                  </td>
                  <td className={styles.num}>{c.assetsDelivered}</td>
                  <td>
                    <span className={styles.meter}>
                      <ProgressBar value={leadPct} size="sm" delayMs={300 + i * 60} className={styles.bar} color={leadPct >= 100 ? "var(--tone-success-solid)" : undefined} />
                      <span className={styles.meterValue}>
                        {c.leads}/{c.leadGoal}
                      </span>
                    </span>
                  </td>
                  <td>
                    <span className={styles.stack}>
                      <span className={styles.strong}>{c.converted}</span>
                      <span className={styles.sub}>{c.leads ? `${conversion}%` : "—"}</span>
                    </span>
                  </td>
                  <td>
                    <Badge tone={healthTone[c.health]} size="sm">
                      {c.health}
                    </Badge>
                  </td>
                  <td className={styles.actions}>
                    <Button size="sm" icon="upload" onClick={() => setImportFor(c.clientId)} aria-label={`Import leads for ${c.practice}`}>
                      Import
                    </Button>
                    <Button size="sm" icon="eye" href={routes.admin.clientPortal(c.clientId).leads} aria-label={`View ${c.practice} portal leads`}>
                      Portal
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
