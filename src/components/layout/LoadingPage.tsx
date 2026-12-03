import styles from "./LoadingPage.module.scss";

/**
 * Static placeholder for a page's content, shown inside the portal's nav and
 * top bar while the page's request-time data (session, clients) loads.
 *
 * Every portal page folder has a loading.tsx that re-exports this. Cache
 * Components only treats navigation to a page as instant when a boundary sits
 * in that page's own segment: one loading.tsx at the portal root does not
 * cover the pages in its subfolders.
 */
export function LoadingPage() {
  return (
    <div className={styles.page} role="status" aria-label="Loading">
      <span className={styles.bar} />
      <span className={`${styles.bar} ${styles.wide}`} />
      <span className={styles.block} />
    </div>
  );
}
