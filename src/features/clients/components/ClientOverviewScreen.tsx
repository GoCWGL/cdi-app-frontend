import Link from "next/link";
import type { ReactNode } from "react";
import type { IconName } from "@/assets/icons/paths";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { Tone } from "@/components/ui/tone";
import { routes } from "@/config/routes";
import { getClientProgressRow } from "@/features/client-success/api/get-client-success";
import { setClientHealth } from "@/features/client-success/actions/set-health";
import { HealthPicker } from "@/features/client-success/components/HealthPicker";
import type { ClientProgressRow } from "@/features/client-success/types";
import { addPayment, removePayment } from "@/features/finance/actions/payments";
import { AddPaymentButton } from "@/features/finance/components/AddPaymentButton";
import { RemovePaymentButton } from "@/features/finance/components/RemovePaymentButton";
import type { InvoiceStatus, PaymentStatus } from "@/features/finance/types";
import { getProfile } from "@/features/profile";
import { can } from "@/lib/auth/access";
import { formatCurrency } from "@/utils/format/currency";
import { cx } from "@/utils/cx";
import { getClientSummary } from "../api/client-summary";
import type { PortalAccess } from "../api/portal-access";
import { profileTabs } from "../lib/profile-tabs";
import { sentLabel } from "../lib/sent-label";
import type { ClientAccount } from "../types";
import { SendPortalLoginButton } from "./SendPortalLoginButton";
import styles from "./ClientOverviewScreen.module.scss";

const paymentTone: Record<PaymentStatus, Tone> = { Succeeded: "success", Pending: "warning", Failed: "danger", Refunded: "neutral" };
const invoiceTone: Record<InvoiceStatus, Tone> = { Draft: "neutral", Sent: "info", Overdue: "danger", Paid: "success" };

const tabHints: Record<string, string> = {
  leads: "Every lead captured and followed up",
  marketing: "Campaigns and marketing assets",
  graphicsApproval: "Graphics sent for the client’s approval",
  socialMedia: "Content posted on their social channels",
  socialAccounts: "The profiles we post to for them",
};

/**
 * Overview tab of a client's full profile: outreach, billing and portal pages,
 * with access, contract, contact (their portal Profile details) and sign-ins on the side.
 */
export async function ClientOverviewScreen({ access }: { access: PortalAccess }) {
  const { account } = access;
  const [summary, progress, profile] = await Promise.all([getClientSummary(account), getClientProgressRow(account.id), getProfile(account.id)]);
  const paths = routes.admin.clientProfile(account.id);
  const canBill = can(access.access, "billing");

  return (
    <div className={styles.layout}>
      <div className={styles.main}>
        {progress && <OutreachPanel progress={progress} />}

        <Panel
          icon="card"
          title="Payments"
          subtitle={`${formatCurrency(summary.paid)} received${summary.pending ? ` · ${formatCurrency(summary.pending)} pending` : ""}`}
          action={
            <span className={styles.panelActions}>
              <PanelLink href={routes.admin.transactions}>All transactions</PanelLink>
              {canBill && (
                <AddPaymentButton
                  client={{ id: account.id, businessName: account.businessName }}
                  openInvoices={summary.invoices
                    .filter((i) => i.status === "Sent" || i.status === "Overdue")
                    .map((i) => ({ id: i.id, number: i.number, description: i.description, amount: i.amount }))}
                  onAdd={addPayment}
                />
              )}
            </span>
          }
          delay={3}
        >
          {summary.payments.length === 0 ? (
            <Empty icon="card">No payments yet.</Empty>
          ) : (
            <ul className={styles.rows}>
              {summary.payments.map((p) => (
                <ActivityRow
                  key={p.id}
                  icon="dollar"
                  tone={paymentTone[p.status]}
                  title={p.description}
                  sub={`${p.date} · ${p.method}`}
                  amount={formatCurrency(p.amount)}
                  status={<Badge tone={paymentTone[p.status]} size="sm">{p.status}</Badge>}
                  action={
                    canBill && !p.invoiceId && (
                      <RemovePaymentButton payment={{ id: p.id, amount: p.amount, description: p.description, date: p.date, client: account.businessName }} onRemove={removePayment} />
                    )
                  }
                />
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          icon="receiptShort"
          title="Invoices"
          subtitle={summary.outstanding ? `${formatCurrency(summary.outstanding)} outstanding` : "All settled"}
          action={<PanelLink href={routes.admin.invoices}>All invoices</PanelLink>}
          delay={3}
        >
          {summary.invoices.length === 0 ? (
            <Empty icon="receiptShort">No invoices yet.</Empty>
          ) : (
            <ul className={styles.rows}>
              {summary.invoices.map((i) => (
                <ActivityRow
                  key={i.id}
                  icon="file"
                  tone={invoiceTone[i.status]}
                  title={i.description}
                  sub={`${i.number} · Issued ${i.issued} · Due ${i.due}`}
                  amount={formatCurrency(i.amount)}
                  status={<Badge tone={invoiceTone[i.status]} size="sm">{i.status}</Badge>}
                />
              ))}
            </ul>
          )}
        </Panel>

        <Panel icon="eye" title="Their portal" subtitle={`Every page ${account.displayName} sees, with the same data`} delay={4}>
          <div className={styles.pages}>
            {profileTabs
              .filter((tab) => tab.route !== "overview")
              .map((tab) => (
                <Link key={tab.route} href={paths[tab.route]} className={styles.page}>
                  <IconTile icon={tab.icon} tone="primary" />
                  <span className={styles.pageText}>
                    <span className={styles.pageName}>{tab.label}</span>
                    <span className={styles.pageHint}>{tabHints[tab.route]}</span>
                  </span>
                  <Icon name="arrowRight" size={15} strokeWidth={2} className={styles.pageArrow} />
                </Link>
              ))}
          </div>
        </Panel>
      </div>

      <aside className={styles.aside} aria-label="Client details">
        <PortalAccessPanel account={account} />

        <Panel icon="calendar" title="Plan & contract" delay={4}>
          <div className={styles.plan}>
            <span className={styles.planLabel}>Package</span>
            <span className={styles.planName}>{account.plan}</span>
          </div>
          {summary.term ? (
            <>
              <div className={styles.term}>
                <div className={styles.termHead}>
                  <span>{summary.term.notStarted ? "Not started" : `${summary.term.total - summary.term.remaining} of ${summary.term.total} months`}</span>
                  <span className={styles.termRemaining}>{summary.term.notStarted ? `Starts ${summary.term.startLabel}` : summary.term.remaining === 0 ? "Ended" : `${summary.term.remaining} left`}</span>
                </div>
                <ProgressBar value={summary.term.notStarted ? 0 : ((summary.term.total - summary.term.remaining) / summary.term.total) * 100} delayMs={400} />
              </div>
              <dl className={styles.list}>
                <Row label="Starts">{summary.term.startLabel}</Row>
                <Row label="Ends">{summary.term.endLabel}</Row>
                <Row label="Length">{summary.term.total} months</Row>
              </dl>
            </>
          ) : (
            <p className={styles.muted}>No contract set. Add one with Edit.</p>
          )}
        </Panel>

        <Panel icon="user" title="Primary contact" delay={5}>
          <div className={styles.contact}>
            <Avatar name={account.primaryContact.name} initials={account.primaryContact.initials} tone="sky" size="lg" />
            <div className={styles.contactText}>
              <span className={styles.contactName}>{account.primaryContact.name}</span>
              <span className={styles.muted}>{account.primaryContact.role}</span>
            </div>
          </div>
          <a href={`mailto:${account.primaryContact.email}`} className={styles.contactEmail}>
            <Icon name="mail" size={15} strokeWidth={2} />
            <span>{account.primaryContact.email}</span>
          </a>
          <dl className={styles.list}>
            <Row label="Mobile">{profile.phone ? <a href={`tel:${profile.phone}`}>{profile.phone}</a> : "—"}</Row>
            <Row label="Job title">{profile.jobTitle || "—"}</Row>
            <Row label="Time zone">{profile.timeZone}</Row>
            <Row label="Member since">{profile.memberSince}</Row>
            <Row label="Two-step verification">
              <Badge tone={profile.twoFactorEnabled ? "success" : "neutral"} size="sm">
                {profile.twoFactorEnabled ? "On" : "Off"}
              </Badge>
            </Row>
          </dl>
        </Panel>

        <Panel icon="laptop" title="Signed in on" subtitle="Devices on their portal account" delay={5}>
          {profile.sessions.length === 0 ? (
            <p className={styles.muted}>Not signed in anywhere.</p>
          ) : (
            <ul className={styles.devices}>
              {profile.sessions.map((s) => (
                <li key={s.id} className={styles.device}>
                  <span className={styles.deviceIcon} aria-hidden="true">
                    <Icon name={s.kind === "phone" ? "smartphone" : "laptop"} size={16} strokeWidth={2} />
                  </span>
                  <span className={styles.deviceText}>
                    <span className={styles.deviceName}>{s.device}</span>
                    <span className={styles.muted}>{s.location}</span>
                  </span>
                  <span className={styles.deviceWhen}>{s.lastActive}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel icon="building" title="Business" delay={5}>
          <dl className={styles.list}>
            <Row label="Legal name">{account.businessName}</Row>
            <Row label="Short name">{account.displayName}</Row>
            <Row label="Support email">{account.supportEmail}</Row>
            <Row label="Client ID">
              <code className={styles.code}>{account.id}</code>
            </Row>
          </dl>
        </Panel>
      </aside>
    </div>
  );
}

/** This month's outreach, the same row the client has on Client Progress. */
function OutreachPanel({ progress }: { progress: ClientProgressRow }) {
  return (
    <Panel
      icon="trendUp"
      title="Community outreach"
      subtitle="As shown on Client Progress. Set the client’s health here."
      action={<PanelLink href={routes.admin.clientProgress}>Client Progress</PanelLink>}
      delay={3}
    >
      <div className={styles.outreachHead}>
        <dl className={styles.outreachMeta}>
          <div>
            <dt>Specialty</dt>
            <dd>{progress.specialty}</dd>
          </div>
          <div>
            <dt>Outreach manager</dt>
            <dd>{progress.owner}</dd>
          </div>
        </dl>
        <HealthPicker clientId={progress.clientId} value={progress.health} onChange={setClientHealth} />
      </div>
      <dl className={styles.outreachStats}>
        <OutreachStat icon="userPlus" label="Total leads" value={progress.leads} />
        <OutreachStat icon="link" label="Referral partners" value={progress.referralPartners} note={progress.newPartners > 0 ? `+${progress.newPartners} new` : undefined} />
        <OutreachStat icon="building" label="Local providers" value={progress.providerRelationships} />
        <OutreachStat icon="image" label="Marketing assets" value={progress.assetsDelivered} />
      </dl>
    </Panel>
  );
}

function OutreachStat({ icon, label, value, note }: { icon: IconName; label: string; value: number; note?: string }) {
  return (
    <div className={styles.outreachStat}>
      <dt className={styles.outreachLabel}>
        <Icon name={icon} size={14} strokeWidth={2} />
        {label}
      </dt>
      <dd className={styles.outreachValue}>
        {value}
        {note && <span className={styles.outreachNote}>{note}</span>}
      </dd>
    </div>
  );
}

function PortalAccessPanel({ account }: { account: ClientAccount }) {
  const login = account.portalLogin;
  const state = !login
    ? { tone: "neutral", label: "No login yet", text: `${account.primaryContact.firstName} can’t sign in yet. Email them a login to open their portal.` }
    : login.sentAt
      ? { tone: "info", label: "Login emailed", text: `Sent to ${login.email}. They sign in with the temporary password in that email.` }
      : { tone: "success", label: "Portal active", text: `${account.primaryContact.firstName} signs in as ${login.email}.` };

  return (
    <Panel icon="key" title="Portal access" delay={3} highlight={!login}>
      <div className={cx(styles.accessState, styles[`access-${state.tone}`])}>
        <span className={styles.accessIcon} aria-hidden="true">
          <Icon name={!login ? "lock" : login.sentAt ? "send" : "checkCircle"} size={18} strokeWidth={2} />
        </span>
        <div className={styles.accessText}>
          <span className={styles.accessLabel}>{state.label}</span>
          <span className={styles.accessNote}>{state.text}</span>
        </div>
      </div>
      <dl className={styles.list}>
        <Row label="Signs in as">{login?.email ?? account.primaryContact.email}</Row>
        {login?.sentAt && <Row label="Last emailed">{sentLabel(login.sentAt)}</Row>}
      </dl>
      <div className={styles.accessActions}>
        <SendPortalLoginButton clientId={account.id} login={login} variant="card" size="md" />
      </div>
    </Panel>
  );
}

function Panel({
  icon,
  title,
  subtitle,
  action,
  delay,
  highlight = false,
  children,
}: {
  icon: IconName;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  delay: 1 | 2 | 3 | 4 | 5;
  highlight?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={cx(styles.panel, highlight && styles.panelHighlight, `u-rise u-delay-${delay}`)}>
      <header className={styles.panelHead}>
        <IconTile icon={icon} tone="primary" size="sm" />
        <div className={styles.panelTitles}>
          <h2 className={styles.panelTitle}>{title}</h2>
          {subtitle && <span className={styles.panelSubtitle}>{subtitle}</span>}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

function PanelLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={styles.panelLink}>
      {children}
      <Icon name="arrowRight" size={14} strokeWidth={2} />
    </Link>
  );
}

function ActivityRow({ icon, tone, title, sub, amount, status, action }: { icon: IconName; tone: Tone; title: string; sub: string; amount: string; status: ReactNode; action?: ReactNode }) {
  return (
    <li className={styles.activity}>
      <IconTile icon={icon} tone={tone} />
      <span className={styles.activityText}>
        <span className={styles.activityTitle}>{title}</span>
        <span className={styles.activitySub}>{sub}</span>
      </span>
      <span className={styles.activityEnd}>
        <span className={styles.amount}>{amount}</span>
        {status}
      </span>
      {action}
    </li>
  );
}

function Empty({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <p className={styles.empty}>
      <Icon name={icon} size={18} strokeWidth={1.8} />
      {children}
    </p>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.row}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
