import styles from "./LoginShowcase.module.scss";

/** Brand copy on the left of the login page. The moving background is LoginBackdrop. */
export function LoginShowcase() {
  return (
    <aside className={styles.showcase}>
      <div className={styles.main}>
        <div className={styles.copy}>
          <span className={styles.eyebrow}>
            <span className={styles.liveDot} />
            Community Liaison Coordinator Program
          </span>
          <h2 className={styles.headline}>
            <span className={styles.line} style={{ animationDelay: "0.1s" }}>
              Build trust.
            </span>
            <span className={styles.line} style={{ animationDelay: "0.25s" }}>
              Build visibility.
            </span>
            <span className={`${styles.line} ${styles.accent}`} style={{ animationDelay: "0.4s" }}>
              Build your patient base.
            </span>
          </h2>
          <p className={styles.tagline}>
            Your outreach hub: every event, referral partner and qualified lead your coordinator brings in, in one
            place.
          </p>
          <p className={styles.byline}>
            Led by <strong>Emmie Saavedra</strong> · 30+ years in the health industry
          </p>
        </div>
      </div>
    </aside>
  );
}
