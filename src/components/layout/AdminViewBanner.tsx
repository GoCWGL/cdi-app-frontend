import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import styles from "./AdminViewBanner.module.scss";

/** Shown when Champion Dentists & Doctors staff view a client's portal. */
export function AdminViewBanner({
  clientName,
  backHref,
  dashboardHref,
}: {
  clientName: string;
  backHref: string;
  dashboardHref: string;
}) {
  return (
    <div role="status" className={`${styles.banner} u-rise`}>
      <Icon name="eye" size={18} strokeWidth={2} />
      <span className={styles.text}>
        <strong>Admin view.</strong> You’re seeing {clientName}’s portal exactly as they do.
      </span>
      <Link href={backHref} className={styles.link}>
        Back to clients
      </Link>
      <Link href={dashboardHref} className={styles.button}>
        <Icon name="dashboard" size={16} strokeWidth={2} />
        Admin dashboard
      </Link>
    </div>
  );
}
