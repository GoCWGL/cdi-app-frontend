import type { ReactNode } from "react";
import styles from "./PageShell.module.scss";

type PageShellProps = {
  /** Sticky navigation column (Sidebar or PortalNav). */
  sidebar: ReactNode;
  /** Optional bar above the page content (search, notifications). */
  topBar?: ReactNode;
  children: ReactNode;
};

/** App chrome: brand-tinted backdrop, floating blobs, sticky nav and main column. */
export function PageShell({ sidebar, topBar, children }: PageShellProps) {
  return (
    <div className={styles.shell}>
      <div aria-hidden="true" className={`${styles.blob} ${styles.blobPrimary}`} />
      <div aria-hidden="true" className={`${styles.blob} ${styles.blobIndigo}`} />
      <div aria-hidden="true" className={`${styles.blob} ${styles.blobTeal}`} />

      <div className={styles.side}>{sidebar}</div>

      <main className={styles.main}>
        {topBar}
        {children}
      </main>
    </div>
  );
}
