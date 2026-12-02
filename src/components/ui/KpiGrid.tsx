import type { IconName } from "@/assets/icons/paths";
import { KpiCard } from "./KpiCard";
import type { Tone } from "./tone";
import styles from "./KpiGrid.module.scss";

export type KpiItem = {
  label: string;
  value: string;
  /** "+12%", "-0.6 pts" or a neutral note like "5 invoices". */
  delta: string;
  sub: string;
  icon: IconName;
  tone: Tone;
};

/** Responsive row of KPI tiles with a staggered entrance. */
export function KpiGrid({ items, startDelayMs = 120 }: { items: readonly KpiItem[]; startDelayMs?: number }) {
  return (
    <section aria-label="Key figures" className={styles.grid}>
      {items.map((kpi, i) => (
        <KpiCard key={kpi.label} {...kpi} delayMs={startDelayMs + i * 60} />
      ))}
    </section>
  );
}
