"use client";

import { startNavigationProgress } from "@/components/layout/NavigationProgress";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { Panel } from "@/components/ui/Panel";
import { Table } from "@/components/ui/Table";
import { Tooltip } from "@/components/ui/Tooltip";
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
  const router = useRouter();
  const [profileFor, setProfileFor] = useState<ClientProgressRow | null>(null);
  const openProfile = () => {
    if (!profileFor) return;
    startNavigationProgress();
    router.push(routes.admin.clientProfile(profileFor.clientId).overview);
    setProfileFor(null);
  };

  const totalLeads = rows.reduce((sum, r) => sum + r.leads, 0);

  return (
    <>
      {/* Add leads is a popup over the page; the import stays an inline panel. */}
      {open?.kind === "add" && (
        <AddLeadPanel key={`add-${open.clientId}`} clients={clients} initialClientId={open.clientId} onAdd={onImport} onClose={close} />
      )}
      {open?.kind === "import" && (
        <LeadImportPanel key={`import-${open.clientId}`} clients={clients} initialClientId={open.clientId} onImport={onImport} onClose={close} />
      )}

      <Modal
        open={profileFor !== null}
        onClose={() => setProfileFor(null)}
        title={profileFor ? `Open ${profileFor.practice}’s profile?` : ""}
        description="You’ll leave Client Progress and go to their full client profile, with billing, contract, contact details and their portal pages."
        icon={<IconTile icon="building" tone="primary" size="lg" variant="solid" />}
        footer={
          <span className={styles.modalActions}>
            <Button type="button" onClick={() => setProfileFor(null)}>
              Stay here
            </Button>
            <Button type="button" variant="primary" icon="arrowRight" onClick={openProfile}>
              Open profile
            </Button>
          </span>
        }
      >
        {profileFor && (
          <div className={styles.modalClient}>
            <Avatar name={profileFor.practice} size="md" />
            <span className={styles.stack}>
              <span className={styles.strong}>{profileFor.practice}</span>
              <span className={styles.sub}>
                {profileFor.contactName}
                {profileFor.contactRole && `, ${profileFor.contactRole}`}
              </span>
            </span>
          </div>
        )}
      </Modal>

      <Panel
        title="Practices"
        subtitle="Outreach and total leads for each practice. New leads appear on the client’s portal Leads page right away."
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
                Total leads <strong>{totalLeads}</strong>
              </span>
            </span>
          </>
        }
      >
        <Table minWidth={900} className={styles.table}>
          <thead>
            <tr>
              <th>Practice</th>
              <th>Client</th>
              <th>Relationships</th>
              <th>Assets</th>
              <th>Leads</th>
              <th>Health</th>
              <th>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c, i) => (
              <tr key={c.clientId} className={styles.row}>
                <td>
                  <span className={styles.person}>
                    <Avatar name={c.practice} tone={avatarTone(i)} size="md" />
                    <span className={styles.stack}>
                      <button type="button" className={styles.practiceLink} onClick={() => setProfileFor(c)}>
                        {c.practice}
                      </button>
                      <span className={styles.sub}>
                        {c.specialty} · {c.owner}
                      </span>
                    </span>
                  </span>
                </td>
                <td>
                  <span className={styles.stack}>
                    <span className={styles.strong}>{c.contactName || "—"}</span>
                    {c.contactRole && <span className={styles.sub}>{c.contactRole}</span>}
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
                <td className={styles.num}>{c.leads}</td>
                <td>
                  <Badge tone={healthTone[c.health]} size="sm">
                    {c.health}
                  </Badge>
                </td>
                <td className={styles.actions}>
                  <Tooltip label="Add a lead">
                    <button type="button" className={styles.iconAction} onClick={() => setOpen({ kind: "add", clientId: c.clientId })} aria-label={`Add a lead for ${c.practice}`}>
                      <Icon name="userPlus" size={15} strokeWidth={2} />
                    </button>
                  </Tooltip>
                  <Tooltip label="Import leads">
                    <button type="button" className={styles.iconAction} onClick={() => setOpen({ kind: "import", clientId: c.clientId })} aria-label={`Import leads for ${c.practice}`}>
                      <Icon name="upload" size={15} strokeWidth={2} />
                    </button>
                  </Tooltip>
                  <Tooltip label="View portal leads">
                    <Link href={routes.admin.clientPortal(c.clientId).leads} className={styles.iconAction} aria-label={`View ${c.practice} portal leads`}>
                      <Icon name="eye" size={15} strokeWidth={2} />
                    </Link>
                  </Tooltip>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Panel>
    </>
  );
}
