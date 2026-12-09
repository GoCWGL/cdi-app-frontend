import { PageHeader } from "@/components/layout/PageHeader";
import { SplitLayout } from "@/components/layout/SplitLayout";
import { Badge } from "@/components/ui/Badge";
import { BarChart } from "@/components/ui/BarChart";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { Dot } from "@/components/ui/Dot";
import { KpiGrid } from "@/components/ui/KpiGrid";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Table } from "@/components/ui/Table";
import type { Tone } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import { formatCurrency } from "@/utils/format/currency";
import { getPayments } from "../api/get-finance";
import type { PaymentStatus } from "../types";
import tableStyles from "./FinanceTable.module.scss";
import styles from "./TransactionsScreen.module.scss";

const statusTone: Record<PaymentStatus, Tone> = { Succeeded: "success", Pending: "warning", Failed: "danger", Refunded: "neutral" };

/** Money received from practices, upcoming payouts and payment methods. */
export async function TransactionsScreen() {
  const data = await getPayments();
  const peak = Math.max(1, ...data.monthly.map((m) => m.value));

  return (
    <>
      <PageHeader
        breadcrumb={["Operations", "Finance", "Transactions"]}
        title="Transactions"
        description="Every card and bank payment from your practices, failed charges to follow up, and when money reaches your account."
        actions={
          <Button variant="glass" icon="download">
            Export
          </Button>
        }
      />
      <KpiGrid items={data.kpis} />
      <SplitLayout
        aside={
          <>
            {data.payout && (
              <Card className={`${styles.payout} u-slide u-delay-3`}>
                <span className={styles.payoutLabel}>Next payout · {data.payout.next}</span>
                <span className={styles.payoutAmount}>{formatCurrency(data.payout.amount)}</span>
                <span className={styles.payoutAccount}>to {data.payout.account}</span>
              </Card>
            )}
            <Card className="u-slide u-delay-3">
              <CardHeader title="Collected per month" subtitle="Last 6 months" />
              <div className={styles.chart}>
                <BarChart
                  ariaLabel={`Monthly collections, latest ${formatCurrency(data.monthly.at(-1)?.value ?? 0)}`}
                  max={peak * 1.15}
                  barWidth="wide"
                  bars={data.monthly.map((m, i) => ({ label: m.label, value: m.value, tip: `${m.label}: ${formatCurrency(m.value)}`, highlight: i === data.monthly.length - 1 }))}
                />
              </div>
            </Card>
            <Card className="u-slide u-delay-4">
              <CardHeader title="How practices pay" />
              <ul className={styles.methods}>
                {data.methods.map((m, i) => (
                  <li key={m.label} className={styles.method}>
                    <span className={styles.methodRow}>
                      <span className={styles.methodLabel}>
                        <Dot tone={m.tone} /> {m.label}
                      </span>
                      <strong>{m.share}%</strong>
                    </span>
                    <ProgressBar value={m.share} color={`var(--tone-${m.tone}-solid)`} delayMs={400 + i * 80} size="sm" />
                  </li>
                ))}
              </ul>
            </Card>
          </>
        }
      >
        <Card padding="xs" className="u-rise u-delay-3">
          <div className={styles.tableHead}>
            <CardHeader title="Payments" subtitle="Most recent first" />
          </div>
          <Table minWidth={720} density="compact">
            <thead>
              <tr>
                <th>Date</th>
                <th>Practice</th>
                <th>Method</th>
                <th className={tableStyles.right}>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {[...data.payments]
                .sort((a, b) => Date.parse(`${b.date} 2026`) - Date.parse(`${a.date} 2026`))
                .map((p) => (
                  <tr key={p.id} className={tableStyles.row}>
                    <td className={tableStyles.muted}>{p.date}</td>
                    <td>
                      <span className={tableStyles.stack}>
                        <span className={tableStyles.strong}>{p.client}</span>
                        <span className={tableStyles.sub}>{p.description}</span>
                      </span>
                    </td>
                    <td className={tableStyles.muted}>{p.method}</td>
                    <td className={cx(tableStyles.right, tableStyles.amount, p.status === "Failed" && styles.failed)}>{formatCurrency(p.amount)}</td>
                    <td>
                      <Badge tone={statusTone[p.status]} size="sm">
                        {p.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
            </tbody>
          </Table>
        </Card>
      </SplitLayout>
    </>
  );
}
