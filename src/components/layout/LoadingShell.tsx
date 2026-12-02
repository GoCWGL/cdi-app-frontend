import styles from "./LoadingShell.module.scss";

/** Static placeholder shown while a portal checks the session. */
export function LoadingShell() {
  return (
    <div className={styles.shell} role="status" aria-label="Loading">
      <div className={styles.side} />
      <div className={styles.main}>
        <span className={styles.bar} />
        <span className={`${styles.bar} ${styles.wide}`} />
        <span className={styles.block} />
      </div>
    </div>
  );
}
