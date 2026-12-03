"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Panel } from "@/components/ui/Panel";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Table } from "@/components/ui/Table";
import { avatarTone, toneClass, type Tone } from "@/components/ui/tone";
import { routes } from "@/config/routes";
import { cx } from "@/utils/cx";
import type { LeadImportResult, LeadImportRow } from "@/features/leads/types";
import type { ClientProgressRow, ProgressHealth } from "../types";
import { AddLeadPanel } from "./AddLeadPanel";
import { LeadImportPanel, type ClientOption } from "./LeadImportPanel";
import styles from "./ProgressWorkspace.module.scss";

const healthTone: Record<ProgressHealth, Tone> = { "On track": "success", "Needs attention": "warning", "At risk": "danger" };
const healthOrder: ProgressHealth[] = ["On track", "Needs attention", "At risk"];

type ProgressWorkspaceProps = {
  rows: ClientProgressRow[];
  clients: ClientOption[];
  /** null: import panel closed. "": open with no client chosen. Otherwise the client id. */
  initialImport: string | null;
  onImport: (clientId: string, rows: LeadImportRow[]) => Promise<LeadImportResult>;
};

type OpenPanel = { kind: "add" | "import"; clientId: string } | null;

/** Per-practice outreach table; each row can open the lead import or manual add for that client. */
export function ProgressWorkspace({ rows, clients, initialImport, onImport }: ProgressWorkspaceProps) {
  const [open, setOpen] = useState<OpenPanel>(initialImport === null ? null : { kind: "import", clientId: initialImport });
  const close = () => setOpen(null);

  const totalLeads = rows.reduce((sum, r) => sum + r.leads, 0);
  const totalGoal = rows.reduce((sum, r) => sum + r.leadGoal, 0);
  const totalConverted = rows.reduce((sum, r) => sum + r.converted, 0);

  return (
    <>
      {/* Add leads is a popup over the page; the import stays an inline panel. */}
      {open?.kind === "add" && (
        <AddLeadPanel key={`add-${open.clientId}`} clients={clients} initialClientId={open.clientId} onAdd={onImport} onClose={close} />
      )}
      {open?.kind === "import" && (
        <LeadImportPanel key={`import-${open.clientId}`} clients={clients} initialClientId={open.clientId} onImport={onImport} onClose={close} />
      )}

      <Panel
        title="Practices"
        subtitle="This month’s outreach and lead results. New leads appear on the client’s portal Leads page right away."
        delay={3}
        flush
        aside={
          <span className={styles.headActions}>
            <Button size="sm" icon="upload" onClick={() => setOpen({ kind: "import", clientId: "" })}>
              Import leads
            </Button>
            <Button size="sm" variant="primary" icon="userPlus" onClick={() => setOpen({ kind: "add", clientId: "" })}>
              Add leads
            </Button>
          </span>
        }
        footer={
          <>
            <span className={styles.health}>
              {healthOrder.map((h) => (
                <span key={h} className={cx(styles.healthItem, toneClass(healthTone[h]))}>
                  <span aria-hidden="true" className={styles.healthDot} />
                  {h}
                  <strong>{rows.filter((r) => r.health === h).length}</strong>
                </span>
              ))}
            </span>
            <span className={styles.totals}>
              <span>
                Leads <strong>{totalLeads}</strong>
                {totalGoal > 0 && ` / ${totalGoal}`}
              </span>
              <span>
                Converted <strong>{totalConverted}</strong>
              </span>
            </span>
          </>
        }
      >
        <Table minWidth={900} className={styles.table}>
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
                        {c.eventsTarget ? `${c.eventsDone}/${c.eventsTarget}` : "—"}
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
                        {c.leadGoal ? `${c.leads}/${c.leadGoal}` : `${c.leads} · no goal`}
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
                    <button type="button" className={styles.iconAction} onClick={() => setOpen({ kind: "add", clientId: c.clientId })} aria-label={`Add a lead for ${c.practice}`} title="Add a lead">
                      <Icon name="userPlus" size={15} strokeWidth={2} />
                    </button>
                    <button type="button" className={styles.iconAction} onClick={() => setOpen({ kind: "import", clientId: c.clientId })} aria-label={`Import leads for ${c.practice}`} title="Import leads">
                      <Icon name="upload" size={15} strokeWidth={2} />
                    </button>
                    <Link href={routes.admin.clientPortal(c.clientId).leads} className={styles.iconAction} aria-label={`View ${c.practice} portal leads`} title="View portal leads">
                      <Icon name="eye" size={15} strokeWidth={2} />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Panel>
    </>
  );
}
