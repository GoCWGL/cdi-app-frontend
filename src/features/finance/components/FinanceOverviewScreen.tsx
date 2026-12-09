import { PageHeader } from "@/components/layout/PageHeader";
import { SplitLayout } from "@/components/layout/SplitLayout";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { KpiGrid } from "@/components/ui/KpiGrid";
import { routes } from "@/config/routes";
import { toneClass } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import { formatCurrency } from "@/utils/format/currency";
import { getFinanceOverview } from "../api/get-finance";
import { transactionTone } from "../lib/transaction-tones";
import { TransactionLedger } from "./TransactionLedger";
import styles from "./FinanceOverview.module.scss";

/** Everything billed and collected in one place: paid, pending, upcoming, overdue and the rest. */
export async function FinanceOverviewScreen() {
  const data = await getFinanceOverview();
  const shown = data.totals.filter((t) => t.count > 0);
  const grand = shown.reduce((sum, t) => sum + t.amount, 0);
  const count = shown.reduce((n, t) => n + t.count, 0);

  return (
    <>
      <PageHeader
        breadcrumb={["Operations", "Finance", "Overview"]}
        title="Finance overview"
        description="Every invoice and payment across your practices: what’s paid, still processing, coming up and overdue."
        actions={
          <>
            <Button variant="glass" icon="card" href={routes.admin.transactions}>
              Transactions
            </Button>
            <Button variant="primary" icon="receipt" raised href={routes.admin.invoices}>
              Invoices
            </Button>
          </>
        }
      />
      <KpiGrid items={data.kpis} />

      <SplitLayout
        aside={
          <Card className="u-slide u-delay-3">
            <CardHeader title="Coming up" subtitle="Sent invoices, soonest due first" action={{ label: "All invoices", href: routes.admin.invoices }} />
            {data.upcoming.length === 0 ? (
              <p className={styles.quiet}>Nothing is waiting to be paid.</p>
            ) : (
              <ul className={styles.upcoming}>
                {data.upcoming.slice(0, 5).map((t) => {
                  const [month, day] = t.dateLabel.replace(",", "").split(" ");
                  return (
                    <li key={t.id} className={styles.upcomingRow}>
                      <span className={styles.cal} aria-hidden="true">
                        <span className={styles.calMonth}>{month}</span>
                        <span className={styles.calDay}>{day}</span>
                      </span>
                      <span className={styles.upcomingText}>
                        <span className={styles.upcomingClient}>{t.client}</span>
                        <span className={styles.upcomingSub}>
                          {t.reference} · due {t.dateLabel}
                        </span>
                      </span>
                      <span className={styles.upcomingAmount}>{formatCurrency(t.amount)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        }
      >
        <Card className={cx(styles.breakdown, "u-rise u-delay-2")}>
          <CardHeader title="Where the money is" subtitle={`${formatCurrency(grand)} across ${count} transaction${count === 1 ? "" : "s"}`} />
          <div className={styles.bar} role="img" aria-label={shown.length ? shown.map((t) => `${t.status} ${formatCurrency(t.amount)}`).join(", ") : "No transactions yet"}>
            {shown.map((t) => (
              <span key={t.status} className={cx(styles.segment, toneClass(transactionTone[t.status]))} style={{ flexGrow: Math.max(t.amount, grand * 0.01) }} />
            ))}
          </div>
          <ul className={styles.legend}>
            {data.totals
              .filter((t) => t.count > 0 || ["Paid", "Pending", "Upcoming", "Overdue"].includes(t.status))
              .map((t) => (
                <li key={t.status} className={toneClass(transactionTone[t.status])}>
                  <span className={styles.swatch} aria-hidden="true" />
                  <span className={styles.legendLabel}>{t.status}</span>
                  <strong>{formatCurrency(t.amount)}</strong>
                  <span className={styles.legendCount}>{t.count}</span>
                </li>
              ))}
          </ul>
        </Card>
      </SplitLayout>

      <div className={styles.ledger}>
        <TransactionLedger transactions={data.transactions} />
      </div>
    </>
  );
}
