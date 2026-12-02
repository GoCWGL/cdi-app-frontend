import type { ReactNode } from "react";
import { cx } from "@/utils/cx";
import { Dot } from "./Dot";
import type { Tone } from "./tone";
import styles from "./Timeline.module.scss";

export type TimelineItem = {
  id: string;
  content: ReactNode;
  meta: string;
  tone: Tone;
};

type TimelineProps = {
  items: readonly TimelineItem[];
  /** Larger dots with a halo, sliding in one after another. */
  emphasis?: boolean;
  /** Start delay (ms) for the staggered entrance; only with emphasis. */
  startDelayMs?: number;
};

export function Timeline({ items, emphasis = false, startDelayMs = 450 }: TimelineProps) {
  return (
    <ol className={styles.list}>
      {items.map((item, i) => (
        <li
          key={item.id}
          className={cx(styles.item, emphasis && "u-slide")}
          style={emphasis ? { animationDelay: `${startDelayMs + i * 90}ms` } : undefined}
        >
          <span className={styles.rail}>
            <Dot tone={item.tone} size={emphasis ? "md" : "sm"} halo={emphasis} className={styles.dot} />
            <span className={styles.line} />
          </span>
          <span className={styles.body}>
            <span className={cx(styles.content, emphasis && styles.contentLarge)}>{item.content}</span>
            <span className={styles.meta}>{item.meta}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
