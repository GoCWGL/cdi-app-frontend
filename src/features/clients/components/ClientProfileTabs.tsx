"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import { Icon } from "@/components/ui/Icon";
import { clientProfileRoutes } from "@/config/routes";
import { cx } from "@/utils/cx";
import { profileTabs } from "../lib/profile-tabs";
import styles from "./ClientProfileTabs.module.scss";

/** Tabs of a client's full profile; each is its own page so it can be linked to. */
export function ClientProfileTabs({ clientId }: { clientId: string }) {
  const pathname = usePathname();
  const paths = clientProfileRoutes(clientId);
  return (
    <nav aria-label="Client profile" className={cx(styles.list, "u-rise u-delay-2")}>
      {profileTabs.map((tab, i) => {
        const on = paths[tab.route] === pathname;
        return (
          <Fragment key={tab.route}>
            {i === 1 && <span aria-hidden="true" className={styles.divider} />}
            <Link href={paths[tab.route]} aria-current={on ? "page" : undefined} className={cx(styles.tab, on && styles.on)}>
              <Icon name={tab.icon} size={15} strokeWidth={2} />
              {tab.label}
            </Link>
          </Fragment>
        );
      })}
    </nav>
  );
}
