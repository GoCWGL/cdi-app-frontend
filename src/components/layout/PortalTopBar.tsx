import type { ReactNode } from "react";
import { NotificationButton } from "@/components/ui/NotificationButton";
import { SearchField } from "@/components/ui/SearchField";
import styles from "./PortalTopBar.module.scss";

/** Search, "Managed by Champion Dentists & Doctors" status and notifications above portal pages. */
export function PortalTopBar({ accountAction }: { accountAction?: ReactNode }) {
  return (
    <header className={`${styles.bar} u-rise`}>
      <SearchField id="portal-search" label="Search your portal" placeholder="Search leads, announcements…" className={styles.search} />
      <span className={styles.spacer} />
      <span className={styles.managed}>
        <span aria-hidden="true" className={styles.online} />
        Managed by Champion Dentists & Doctors
      </span>
      <NotificationButton />
      {accountAction}
    </header>
  );
}
