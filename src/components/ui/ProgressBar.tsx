import type { CSSProperties } from "react";
import { cx } from "@/utils/cx";
import styles from "./ProgressBar.module.scss";

type ProgressBarProps = {
  /** 0–100. */
  value: number;
  /** Any CSS color, ideally a token: "var(--color-primary)". Defaults to primary. */
  color?: string;
  delayMs?: number;
  size?: "sm" | "md";
  /** Square ends (used inside table cells). */
  flat?: boolean;
  className?: string;
};

export function ProgressBar({ value, color, delayMs = 0, size = "md", flat = false, className }: ProgressBarProps) {
  const style = {
    "--bar-value": `${Math.max(0, Math.min(100, value))}%`,
    "--bar-color": color ?? "var(--color-primary)",
    "--bar-delay": `${delayMs}ms`,
  } as CSSProperties;

  return (
    <span className={cx(styles.track, styles[size], className)} style={style} aria-hidden="true">
      <span className={cx(styles.fill, flat && styles.flat)} />
    </span>
  );
}
