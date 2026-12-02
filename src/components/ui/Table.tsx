import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/utils/cx";
import styles from "./Table.module.scss";

type TableProps = {
  /** Minimum width before the table scrolls horizontally. */
  minWidth: number;
  /** Cell padding: compact 10px, regular 12px/14px. */
  density?: "compact" | "regular";
  children: ReactNode;
  className?: string;
};

/** Horizontally scrollable data table with the app's header/row styling. */
export function Table({ minWidth, density = "regular", children, className }: TableProps) {
  return (
    <div className={cx(styles.scroll, className)}>
      <table className={cx(styles.table, styles[density])} style={{ "--table-min": `${minWidth}px` } as CSSProperties}>
        {children}
      </table>
    </div>
  );
}
