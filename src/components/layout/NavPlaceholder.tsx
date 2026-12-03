import styles from "./NavPlaceholder.module.scss";

/**
 * Static stand-in for a portal's navigation column while the session check
 * behind it runs, sized like the nav it replaces so the page doesn't shift.
 */
export function NavPlaceholder({ variant }: { variant: "admin" | "portal" }) {
  return <div aria-hidden="true" className={`${styles.nav} ${styles[variant]}`} />;
}
