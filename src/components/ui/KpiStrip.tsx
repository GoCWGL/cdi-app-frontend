import type { CSSProperties } from "react";
import { cx } from "@/utils/cx";
import { Card } from "./Card";
import { Icon } from "./Icon";
import type { KpiItem } from "./KpiGrid";
import { toneClass, type Tone } from "./tone";
import styles from "./KpiStrip.module.scss";

type KpiStripProps = {
  items: readonly KpiItem[];
  /** Rewrites each value as it is drawn, e.g. to count up on load. */
  formatValue?: (value: string) => string;
  /** Entrance animation step (u-delay-1 … u-delay-5). */
  delay?: 1 | 2 | 3 | 4 | 5;
};

function deltaTone(delta: string): Tone {
  if (delta.startsWith("+")) return "success";
  if (delta.startsWith("-")) return "danger";
  return "neutral";
}

/**
 * Key figures as one card split into cells by hairline dividers. Column
 * counts are picked from the number of items so no row is left half-empty.
 */
export function KpiStrip({ items, formatValue, delay = 2 }: KpiStripProps) {
  const n = items.length;
  const columns = {
    "--cols": n,
    "--cols-md": n % 3 === 0 ? 3 : n % 2 === 0 ? 2 : Math.min(n, 3),
    "--cols-sm": n % 2 === 0 ? 2 : 1,
  } as CSSProperties;

  return (
    <Card as="section" padding="none" aria-label="Key figures" className={cx(styles.strip, `u-rise u-delay-${delay}`)} style={columns}>
      {items.map((kpi) => (
        <div key={kpi.label} className={styles.metric}>
          <div className={styles.top}>
            <span className={styles.label}>{kpi.label}</span>
            <span aria-hidden="true" className={cx(styles.icon, toneClass(kpi.tone))}>
              <Icon name={kpi.icon} size={15} strokeWidth={2} />
            </span>
          </div>
          <span className={styles.value}>{formatValue ? formatValue(kpi.value) : kpi.value}</span>
          <div className={styles.foot}>
            <span className={cx(styles.delta, toneClass(deltaTone(kpi.delta)))}>{kpi.delta}</span>
            <span className={styles.sub}>{kpi.sub}</span>
          </div>
        </div>
      ))}
    </Card>
  );
}
