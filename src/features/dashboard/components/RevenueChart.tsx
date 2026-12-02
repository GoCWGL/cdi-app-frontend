import { BarChart } from "@/components/ui/BarChart";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { formatCurrency } from "@/utils/format/currency";
import type { RevenuePoint } from "../types";
import styles from "./RevenueChart.module.scss";

type RevenueChartProps = {
  points: RevenuePoint[];
  summary: { total: string; change: string };
};

export function RevenueChart({ points, summary }: RevenueChartProps) {
  const first = points[0];
  const last = points[points.length - 1];
  return (
    <Card lift className={`${styles.card} u-rise u-delay-3`}>
      <CardHeader
        title="Revenue trend"
        subtitle="Paid invoices, last 12 months"
        aside={
          <div className={styles.total}>
            <span className={styles.amount}>{summary.total}</span>
            <span className={styles.change}>{summary.change}</span>
          </div>
        }
      />
      <BarChart
        max={50000}
        yAxis={["$50k", "$25k", "$0"]}
        ariaLabel={`Monthly revenue rising from ${formatCurrency(first.amount)} in ${first.month} to ${formatCurrency(last.amount)} in ${last.month}`}
        startDelayMs={350}
        delayStepMs={55}
        bars={points.map((point, i) => ({
          label: point.month,
          value: point.amount,
          tip: `${point.month}: ${formatCurrency(point.amount)}`,
          highlight: i === points.length - 1,
        }))}
      />
    </Card>
  );
}
