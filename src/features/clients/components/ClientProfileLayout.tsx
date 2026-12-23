import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import type { IconName } from "@/assets/icons/paths";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { avatarTone } from "@/components/ui/tone";
import { routes } from "@/config/routes";
import { setTotalPaid } from "@/features/finance/actions/payments";
import { getPackages } from "@/features/finance/api/get-finance";
import { TotalPaidButton } from "@/features/finance/components/TotalPaidButton";
import { can } from "@/lib/auth/access";
import { formatCurrency } from "@/utils/format/currency";
import { cx } from "@/utils/cx";
import { updateClient } from "../actions/clients";
import { getClientSummary } from "../api/client-summary";
import { getClients } from "../api/get-clients";
import { getClientProfileAccess } from "../api/portal-access";
import { planOptions } from "../lib/plan-options";
import { ClientProfileTabs } from "./ClientProfileTabs";
import { DeleteClientButton } from "./DeleteClientButton";
import { EditClientButton } from "./EditClientButton";
import styles from "./ClientProfileLayout.module.scss";

type ClientProfileLayoutProps = { params: Promise<{ clientId: string }>; children: ReactNode };

/**
 * /admin/clients/:id — an admin's full profile of one client: who they are,
 * then every page of their portal as tabs. The header waits on the session
 * inside its own Suspense boundary; each tab checks access too.
 */
export function ClientProfileLayout({ params, children }: ClientProfileLayoutProps) {
  return (
    <>
      <Suspense fallback={<div className={styles.placeholder} aria-hidden="true" />}>
        <ClientProfileHeader params={params} />
      </Suspense>
      <div className={styles.body}>{children}</div>
    </>
  );
}

async function ClientProfileHeader({ params }: { params: Promise<{ clientId: string }> }) {
  const { account, access } = await getClientProfileAccess((await params).clientId);
  const [clients, packages, summary] = await Promise.all([getClients(), getPackages(), getClientSummary(account)]);
  const index = Math.max(
    clients.findIndex((c) => c.id === account.id),
    0,
  );
  const { term } = summary;

  return (
    <div className={styles.header}>
      <nav aria-label="Breadcrumb" className={`${styles.crumbs} u-rise`}>
        <Link href={routes.admin.clients} className={styles.crumbLink}>
          <Icon name="chevronLeft" size={14} strokeWidth={2.2} />
          Clients
        </Link>
        <span aria-hidden="true" className={styles.crumbSep}>
          /
        </span>
        <span aria-current="page" className={styles.crumbHere}>
          {account.businessName}
        </span>
      </nav>

      <section className={`${styles.hero} u-rise u-delay-1`} aria-labelledby="client-name">
        <div className={styles.cover} aria-hidden="true" />

        <div className={styles.top}>
          <Avatar name={account.businessName} initials={account.initials} tone={avatarTone(index + 4)} size="xxl" className={styles.avatar} />
          <div className={styles.identity}>
            <div className={styles.titleRow}>
              <h1 id="client-name" className={styles.title}>
                {account.businessName}
              </h1>
              <span className={cx(styles.status, styles[`status${account.status}`])}>
                <span className={styles.statusDot} aria-hidden="true" />
                {account.status}
              </span>
              {!account.portalLogin && (
                <Link href={routes.admin.clientProfile(account.id).overview} className={styles.noLogin}>
                  <Icon name="lock" size={12} strokeWidth={2.2} />
                  No portal login yet
                </Link>
              )}
            </div>
            <ul className={styles.meta} aria-label="Client details">
              <MetaItem icon="receipt">{account.plan}</MetaItem>
              <MetaItem icon="user">
                {account.primaryContact.name}, {account.primaryContact.role}
              </MetaItem>
              <MetaItem icon="mail">
                <a href={`mailto:${account.primaryContact.email}`}>{account.primaryContact.email}</a>
              </MetaItem>
            </ul>
          </div>
          <div className={styles.actions}>
            <EditClientButton client={account} plans={planOptions(packages)} onUpdate={updateClient} size="md" />
            <Button href={routes.admin.clientPortal(account.id).dashboard} size="md" icon="eye" variant="dark">
              View portal
            </Button>
            <DeleteClientButton client={{ id: account.id, businessName: account.businessName }} />
          </div>
        </div>

        <dl className={styles.stats}>
          <Stat label="Total leads" value={String(account.totalLeads)} note="All months combined" />
          <Stat
            label="Total paid"
            value={formatCurrency(summary.paid)}
            note={summary.pending ? `${formatCurrency(summary.pending)} pending` : `${summary.payments.length} payment${summary.payments.length === 1 ? "" : "s"}`}
            action={can(access, "billing") && <TotalPaidButton client={{ id: account.id, businessName: account.businessName }} paid={summary.paid} onSave={setTotalPaid} />}
          />
          <Stat
            label="Outstanding"
            value={formatCurrency(summary.outstanding)}
            note={summary.overdue ? `${summary.overdue} overdue invoice${summary.overdue === 1 ? "" : "s"}` : "Nothing overdue"}
            alert={summary.overdue > 0}
          />
          <div className={styles.stat}>
            <dt className={styles.statLabel}>Contract</dt>
            <dd className={styles.statValue}>
              {!term ? "None" : term.notStarted ? `Starts ${term.startLabel}` : term.remaining === 0 ? "Ended" : `${term.remaining} mo left`}
            </dd>
            {term && (
              <dd className={styles.statProgress}>
                <ProgressBar value={term.notStarted ? 0 : ((term.total - term.remaining) / term.total) * 100} size="sm" delayMs={300} />
                <span className={styles.statNote}>
                  {term.startLabel} – {term.endLabel}
                </span>
              </dd>
            )}
          </div>
        </dl>
      </section>

      <ClientProfileTabs clientId={account.id} access={access} />
    </div>
  );
}

function MetaItem({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <li className={styles.metaItem}>
      <Icon name={icon} size={15} strokeWidth={2} />
      <span>{children}</span>
    </li>
  );
}

function Stat({ label, value, note, alert = false, action }: { label: string; value: string; note: string; alert?: boolean; action?: ReactNode }) {
  return (
    <div className={styles.stat}>
      <dt className={styles.statLabel}>{label}</dt>
      <dd className={cx(styles.statValue, styles.statValueRow)}>
        {value}
        {action}
      </dd>
      <dd className={cx(styles.statNote, alert && styles.statAlert)}>{note}</dd>
    </div>
  );
}
