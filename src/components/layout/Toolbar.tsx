import type { ReactNode } from "react";
import { cx } from "@/utils/cx";
import styles from "./Toolbar.module.scss";

type ToolbarProps = {
  /** Usually a SearchField and filter buttons. */
  children: ReactNode;
  /** Controls pushed to the right edge. */
  end?: ReactNode;
  className?: string;
};

/** Wrapping row of list controls above a table or grid. */
export function Toolbar({ children, end, className }: ToolbarProps) {
  return (
    <section className={cx(styles.toolbar, className)}>
      {children}
      {end && (
        <>
          <span className={styles.spacer} />
          {end}
        </>
      )}
    </section>
  );
}

/** Class for a SearchField placed in a Toolbar. */
export const toolbarSearchClass = styles.search;
