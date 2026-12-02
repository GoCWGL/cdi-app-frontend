import { Card } from "@/components/ui/Card";
import { formatCurrency } from "@/utils/format/currency";
import type { PipelineSummary } from "../types";
import styles from "./PipelineSummaryTiles.module.scss";

export function PipelineSummaryTiles({ summary }: { summary: PipelineSummary }) {
  const tiles = [
    { label: "Open pipeline", value: formatCurrency(summary.openTotal) },
    { label: "Weighted forecast", value: formatCurrency(summary.weightedForecast) },
    { label: "Avg. deal size", value: formatCurrency(summary.averageDeal) },
    { label: "Win rate (90 days)", value: summary.winRate },
  ];
  return (
    <section aria-label="Pipeline summary" className={styles.grid}>
      {tiles.map((tile, i) => (
        <Card key={tile.label} padding="none" lift delayMs={100 + i * 70} className={styles.tile}>
          <span className={styles.label}>{tile.label}</span>
          <span className={styles.value}>{tile.value}</span>
        </Card>
      ))}
    </section>
  );
}
