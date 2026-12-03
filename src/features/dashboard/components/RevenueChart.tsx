import { BarChart } from "@/components/ui/BarChart";
import { formatCurrency } from "@/utils/format/currency";
import type { RevenuePoint } from "../types";
import { Panel } from "@/components/ui/Panel";
import styles from "./RevenueChart.module.scss";

type RevenueChartProps = {
  points: RevenuePoint[];
  summary: { total: string; change: string; subtitle: string };
};

const short = (n: number) => (n >= 1000 ? `$${Math.round(n / 100) / 10}k` : `$${n}`);

export function RevenueChart({ points, summary }: RevenueChartProps) {
  const first = points[0];
  const last = points[points.length - 1];
  // Round the scale up to a tidy step so the tallest bar fits.
  const peak = Math.max(...points.map((p) => p.amount), 1);
  const step = 10 ** Math.floor(Math.log10(peak));
  const max = Math.ceil(peak / step) * step;
  const positive = !summary.change.startsWith("-");
  return (
    <Panel title="Revenue trend" subtitle={summary.subtitle} delay={3}>
      <div className={styles.summary}>
        <span className={styles.amount}>{summary.total}</span>
        <span className={positive ? styles.up : styles.down}>{summary.change}</span>
      </div>
      <div className={styles.chart}>
        <BarChart
          max={max}
          yAxis={[short(max), short(max / 2), "$0"]}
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
      </div>
    </Panel>
  );
}
