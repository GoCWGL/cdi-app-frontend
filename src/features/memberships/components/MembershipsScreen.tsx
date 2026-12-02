import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Table } from "@/components/ui/Table";
import { toneClass } from "@/components/ui/tone";
import { routes } from "@/config/routes";
import { cx } from "@/utils/cx";
import type { PortalScope } from "@/types/portal";
import { getMemberships } from "../api/get-memberships";
import styles from "./MembershipsScreen.module.scss";

/** Client portal memberships & billing. Static Server Component. */
export async function MembershipsScreen({ scope }: { scope: PortalScope }) {
  const data = await getMemberships(scope.clientId);

  return (
    <>
      <PageHeader
        title="Memberships"
        description="Your plan with Champion Dentists & Doctors, what’s included, and your billing history."
        actions={
          <>
            <Button href={`mailto:${data.billingEmail}`} variant="glass">
              Contact billing
            </Button>
            <Button variant="primary" icon="plus" raised>
              Request a new feature
            </Button>
          </>
        }
      />

      <section className={styles.row}>
        <Card padding="none" lift className={`${styles.plan} u-rise u-delay-2`}>
          <span aria-hidden="true" className={styles.orb} />
          <div className={styles.planMeta}>
            <span className={styles.eyebrow}>Current plan</span>
            <Badge tone="success">Active</Badge>
          </div>
          <div className={styles.planHead}>
            <div className={styles.planTitle}>
              <h2 className={styles.planName}>{data.currentPlan.name}</h2>
              <span className={styles.muted}>{data.currentPlan.summary}</span>
            </div>
            <Button href={routes.packages} variant="dark" className={styles.compare}>
              Compare with Premium
            </Button>
          </div>
          <div className={styles.facts}>
            {data.facts.map((fact) => (
              <div key={fact.label} className={styles.fact}>
                <span className={styles.factLabel}>{fact.label}</span>
                <span className={styles.factValue}>{fact.value}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card padding="none" lift className={`${styles.usage} u-rise u-delay-3`}>
          <h2 className={styles.cardTitle}>This month’s usage</h2>
          {data.usage.map((meter, i) => (
            <div key={meter.label} className={styles.meter}>
              <div className={styles.meterRow}>
                <span className={styles.meterLabel}>{meter.label}</span>
                <span className={styles.meterValue}>
                  {meter.allowance ? `${meter.used} of ${meter.allowance}` : `${meter.used} · unlimited`}
                </span>
              </div>
              <ProgressBar
                value={meter.allowance ? (meter.used / meter.allowance) * 100 : 18}
                color={`var(--tone-${meter.tone}-fg, var(--color-primary))`}
                delayMs={450 + i * 120}
              />
            </div>
          ))}
          <span className={styles.note}>Usage resets on the 1st of each month.</span>
        </Card>
      </section>

      <section className={styles.section}>
        <h2 className={`${styles.sectionTitle} u-rise u-delay-3`}>Your memberships</h2>
        <div className={styles.memberships}>
          {data.memberships.map((membership, i) => (
            <Card key={membership.id} as="article" lift delayMs={300 + i * 90} className={styles.membership}>
              <div className={styles.membershipHead}>
                <span className={cx(styles.membershipIcon, toneClass(membership.tone))}>
                  <Icon name={membership.icon} />
                </span>
                <span className={styles.membershipTitle}>
                  <span className={styles.membershipName}>{membership.name}</span>
                  <span className={styles.membershipSub}>{membership.sub}</span>
                </span>
              </div>
              <span className={styles.price}>{membership.price}</span>
              <ul className={styles.items}>
                {membership.items.map((item) => (
                  <li key={item} className={styles.item}>
                    <Icon name="check" size={16} strokeWidth={2.4} className={styles.check} />
                    {item}
                  </li>
                ))}
              </ul>
              <span className={styles.renewal}>{membership.renewal}</span>
            </Card>
          ))}
        </div>
      </section>

      <section className={styles.row}>
        <Card className={`${styles.billing} u-rise u-delay-4`}>
          <h2 className={styles.cardTitle}>Billing history</h2>
          <Table minWidth={560}>
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Date</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Download</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.invoices.map((invoice) => (
                <tr key={invoice.number} className={styles.invoiceRow}>
                  <td className={styles.strong}>{invoice.number}</td>
                  <td className={styles.nowrapMuted}>{invoice.date}</td>
                  <td>{invoice.description}</td>
                  <td className={styles.strong}>{invoice.amount}</td>
                  <td>
                    <Badge tone={invoice.status === "Paid" ? "success" : "warning"}>{invoice.status}</Badge>
                  </td>
                  <td>
                    {/* TODO(api): link to the invoice PDF endpoint. */}
                    <button type="button" aria-label={`Download ${invoice.number}`} className={styles.download}>
                      <Icon name="download" size={18} strokeWidth={2} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>

        <Card padding="none" lift className={`${styles.upgrade} u-rise u-delay-5`}>
          <Badge tone="violet" className={styles.upgradeBadge}>
            Premium
          </Badge>
          <h2 className={styles.upgradeTitle}>Ready for more?</h2>
          <span className={styles.muted}>
            Premium adds advanced automations, custom modules, course and membership tools, and custom dashboards.
          </span>
          <Button href={routes.packages} variant="violet" className={styles.upgradeButton}>
            Talk to us about upgrading
          </Button>
        </Card>
      </section>
    </>
  );
}
