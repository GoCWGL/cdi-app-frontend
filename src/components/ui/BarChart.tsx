import type { CSSProperties } from "react";
import { cx } from "@/utils/cx";
import styles from "./BarChart.module.scss";

export type Bar = {
  label: string;
  value: number;
  /** Tooltip text. */
  tip?: string;
  /** Draw in full brand color (e.g. the current month). */
  highlight?: boolean;
};

type BarChartProps = {
  bars: readonly Bar[];
  /** Value at the top of the plot. */
  max: number;
  /** Accessible summary of what the chart shows. */
  ariaLabel: string;
  /** Labels down the left axis, top to bottom, with gridlines. */
  yAxis?: readonly string[];
  /** Print each value above its bar. */
  showValues?: boolean;
  barWidth?: "narrow" | "wide";
  startDelayMs?: number;
  delayStepMs?: number;
};

export function BarChart({
  bars,
  max,
  ariaLabel,
  yAxis,
  showValues = false,
  barWidth = "narrow",
  startDelayMs = 300,
  delayStepMs = 60,
}: BarChartProps) {
  return (
    <div className={styles.chart}>
      {yAxis && (
        <div aria-hidden="true" className={styles.axis}>
          {yAxis.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
      )}
      <div
        role="img"
        aria-label={ariaLabel}
        className={cx(styles.plot, yAxis && styles.grid, showValues && styles.withValues)}
      >
        {bars.map((bar, i) => (
          <div key={bar.label} title={bar.tip} className={styles.column}>
            {showValues && <span className={styles.value}>{bar.value}</span>}
            <div
              className={cx(styles.bar, styles[barWidth], bar.highlight && styles.highlight)}
              style={
                {
                  "--bar-ratio": Math.min(bar.value / max, 1),
                  animationDelay: `${startDelayMs + i * delayStepMs}ms`,
                } as CSSProperties
              }
            />
            <span className={styles.label}>{bar.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
