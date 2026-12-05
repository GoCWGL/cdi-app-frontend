"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { PanelToggleIcon } from "@/components/ui/PanelToggleIcon";
import { portalRoutes, type PortalRoutes } from "@/config/routes";
import { cx } from "@/utils/cx";
import { portalAccountGroup, portalNavGroups, type PortalNavGroup } from "./portal-nav";
import styles from "./PortalNav.module.scss";

export type PortalNavProps = {
  /** Where this portal is mounted: /client, or /admin/clients/:id/portal for an admin. */
  basePath: string;
  client: { name: string; initials: string };
  user: { name: string; initials: string; role: string };
  /** Rendered next to the user, e.g. a sign-out button. */
  accountAction?: ReactNode;
  /** Counts shown beside menu items (unread announcements, new leads); hidden when zero. */
  badges?: Partial<Record<keyof PortalRoutes, number>>;
};

/**
 * Client portal navigation. Client Component for the collapse toggle and
 * the sliding active-page indicator.
 */
export function PortalNav({ basePath, client, user, accountAction, badges }: PortalNavProps) {
  const pathname = usePathname();
  const paths = portalRoutes(basePath);
  const [collapsed, setCollapsed] = useState(false);
  const expanded = !collapsed;
  const toggleLabel = collapsed ? "Expand menu" : "Collapse menu";

  const renderGroup = ({ label, items }: PortalNavGroup, offset: number) => {
    const activeIndex = items.findIndex((item) => paths[item.route] === pathname);
    return (
      <div key={label} role="group" aria-label={label} className={styles.group}>
        {expanded ? (
          <span className={cx(styles.section, styles.fade)}>{label}</span>
        ) : (
          <span aria-hidden="true" className={styles.sectionRule} />
        )}
        <div className={styles.list} style={{ "--pn-index": Math.max(activeIndex, 0) } as CSSProperties}>
          <span aria-hidden="true" className={cx(styles.indicator, activeIndex < 0 && styles.indicatorHidden)} />
          {items.map((item, i) => {
            const on = i === activeIndex;
            const badge = badges?.[item.route] ?? 0;
            return (
              <Link
                key={item.route}
                href={paths[item.route]}
                aria-current={on ? "page" : undefined}
                title={item.label}
                className={cx(styles.item, on && styles.itemOn, !expanded && styles.itemCompact)}
                style={{ animationDelay: `${80 + (offset + i) * 60}ms` }}
              >
                <Icon name={item.icon} />
                {expanded && <span className={styles.itemLabel}>{item.label}</span>}
                {badge > 0 && (
                  <span className={cx(expanded ? styles.badge : styles.badgeDot, on && styles.badgeOn)}>{badge > 99 ? "99+" : badge}</span>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    );
  };

  // Running item counts keep the staggered entrance flowing down the whole menu.
  const offsets = portalNavGroups.map((_, g) =>
    portalNavGroups.slice(0, g).reduce((sum, group) => sum + group.items.length, 0),
  );
  const accountOffset = portalNavGroups.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <nav aria-label="Client portal" className={cx(styles.root, collapsed && styles.rootCollapsed)}>
      <div className={styles.brand}>
        <span className={styles.logo}>{client.initials}</span>
        {expanded && (
          <span className={cx(styles.stack, styles.fade)}>
            <span className={styles.brandName}>{client.name}</span>
            <span className={styles.brandSub}>Client portal</span>
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        aria-label={toggleLabel}
        aria-expanded={expanded}
        title={toggleLabel}
        className={cx(styles.toggle, !expanded && styles.toggleCompact)}
      >
        <PanelToggleIcon collapsed={collapsed} size={18} />
        {expanded && <span className={styles.fade}>Collapse menu</span>}
      </button>

      <div className={styles.groups}>{portalNavGroups.map((group, g) => renderGroup(group, offsets[g]))}</div>

      <span className={styles.spacer} />

      {renderGroup(portalAccountGroup, accountOffset)}

      <div className={styles.user}>
        <Avatar name={user.name} initials={user.initials} tone="sky" size="lg" online className={styles.userAvatar} />
        {expanded && (
          <span className={cx(styles.stack, styles.fade)}>
            <span className={styles.userName}>{user.name}</span>
            <span className={styles.brandSub}>{user.role}</span>
          </span>
        )}
        {expanded && accountAction}
      </div>
    </nav>
  );
}
