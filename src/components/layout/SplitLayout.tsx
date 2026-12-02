import type { ReactNode } from "react";
import { cx } from "@/utils/cx";
import styles from "./SplitLayout.module.scss";

type SplitLayoutProps = {
  children: ReactNode;
  /** Narrow side column; wraps below the main column on small screens. */
  aside: ReactNode;
  className?: string;
};

/** Main content with a narrower side column, the standard module page layout. */
export function SplitLayout({ children, aside, className }: SplitLayoutProps) {
  return (
    <div className={cx(styles.split, className)}>
      <div className={styles.main}>{children}</div>
      <aside className={styles.aside}>{aside}</aside>
    </div>
  );
}
