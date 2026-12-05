import Link from "next/link";
import { Icon } from "./Icon";
import styles from "./NotificationButton.module.scss";

type NotificationButtonProps = {
  hasUnread?: boolean;
  /** Opens this page (e.g. the notifications inbox) instead of acting as a plain button. */
  href?: string;
};

export function NotificationButton({ hasUnread = true, href }: NotificationButtonProps) {
  const label = hasUnread ? "Notifications (unread)" : "Notifications";
  const inner = (
    <>
      <Icon name="bell" size={18} strokeWidth={2} />
      {hasUnread && (
        <>
          <span aria-hidden="true" className={`${styles.dot} u-pulse`} />
          <span aria-hidden="true" className={`${styles.dot} ${styles.ring}`} />
        </>
      )}
    </>
  );
  return href ? (
    <Link href={href} className={styles.button} aria-label={label} title={label}>
      {inner}
    </Link>
  ) : (
    <button type="button" className={styles.button} aria-label={label}>
      {inner}
    </button>
  );
}
