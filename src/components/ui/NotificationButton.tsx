import { Icon } from "./Icon";
import styles from "./NotificationButton.module.scss";

export function NotificationButton({ hasUnread = true }: { hasUnread?: boolean }) {
  return (
    <button type="button" className={styles.button} aria-label={hasUnread ? "Notifications (unread)" : "Notifications"}>
      <Icon name="bell" size={18} strokeWidth={2} />
      {hasUnread && (
        <>
          <span aria-hidden="true" className={`${styles.dot} u-pulse`} />
          <span aria-hidden="true" className={`${styles.dot} ${styles.ring}`} />
        </>
      )}
    </button>
  );
}
