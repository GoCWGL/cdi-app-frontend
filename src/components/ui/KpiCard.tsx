import type { IconName } from "@/assets/icons/paths";
import { cx } from "@/utils/cx";
import { Card } from "./Card";
import { Icon } from "./Icon";
import { toneClass, type Tone } from "./tone";
import styles from "./KpiCard.module.scss";

type KpiCardProps = {
  label: string;
  value: string;
  /** "+12%", "-0.6 pts" or a neutral note like "5 invoices". */
  delta: string;
  sub: string;
  icon: IconName;
  tone: Tone;
  delayMs?: number;
  size?: "md" | "lg";
};

function deltaTone(delta: string): Tone {
  if (delta.startsWith("+")) return "success";
  if (delta.startsWith("-")) return "danger";
  return "neutral";
}

export function KpiCard({ label, value, delta, sub, icon, tone, delayMs, size = "md" }: KpiCardProps) {
  return (
    <Card padding="sm" lift delayMs={delayMs} className={styles.card}>
      <div className={styles.top}>
        <span className={styles.label}>{label}</span>
        <span className={cx(styles.icon, toneClass(tone))}>
          <Icon name={icon} size={16} strokeWidth={2} />
        </span>
      </div>
      <span className={cx(styles.value, styles[size])}>{value}</span>
      <div className={styles.foot}>
        <span className={cx(styles.delta, toneClass(deltaTone(delta)))}>{delta}</span>
        <span className={styles.sub}>{sub}</span>
      </div>
    </Card>
  );
}
