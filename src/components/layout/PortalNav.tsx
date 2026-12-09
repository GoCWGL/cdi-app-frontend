"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { PanelToggleIcon } from "@/components/ui/PanelToggleIcon";
import { portalRoutes, type PortalRoutes } from "@/config/routes";
import { cx } from "@/utils/cx";
import { portalAccountGroups, portalFooterGroups, portalNavGroups, type PortalNavGroup, type PortalNavItem } from "./portal-nav";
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
 * Client portal navigation: the main menu, plus a second sidebar with the
 * client's account pages (profile, settings, social accounts) that opens from
 * the client's name at the top. Client Component for the collapse toggles and
 * the sliding active-page indicator.
 */
export function PortalNav({ basePath, client, user, accountAction, badges }: PortalNavProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const paths = portalRoutes(basePath);
  const hrefOf = (item: PortalNavItem) => (item.section ? `${paths[item.route]}?section=${item.section}` : paths[item.route]);
  /** On the item's page and, for a section, showing that section (the first one listed when the URL names none). */
  const isOn = (item: PortalNavItem, group: PortalNavGroup) => {
    if (paths[item.route] !== pathname) return false;
    if (!item.section) return true;
    const first = group.items.find((i) => i.route === item.route && i.section)?.section;
    return (searchParams.get("section") ?? first) === item.section;
  };
  const [collapsed, setCollapsed] = useState(false);
  const expanded = !collapsed;
  const toggleLabel = collapsed ? "Expand menu" : "Collapse menu";

  // The account sidebar is open on its own pages until closed, and elsewhere once opened from the client's name.
  const onAccountPage = portalAccountGroups.some((group) => group.items.some((item) => paths[item.route] === pathname));
  const [accountPicked, setAccountPicked] = useState<boolean | null>(null);
  const accountOpen = accountPicked ?? onAccountPage;

  /** `compact` shows icons only, with a rule in place of the group heading. */
  const renderGroup = (group: PortalNavGroup, offset: number, compact: boolean) => {
    const { label, items } = group;
    const activeIndex = items.findIndex((item) => isOn(item, group));
    return (
      <div key={label} role="group" aria-label={label} className={styles.group}>
        {!compact ? (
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
                key={`${item.route}:${item.section ?? ""}`}
                href={hrefOf(item)}
                aria-current={on ? "page" : undefined}
                title={item.label}
                onClick={() => setAccountPicked(null)}
                className={cx(styles.item, on && styles.itemOn, compact && styles.itemCompact)}
                style={{ animationDelay: `${80 + (offset + i) * 60}ms` }}
              >
                <Icon name={item.icon} />
                {!compact && <span className={styles.itemLabel}>{item.label}</span>}
                {badge > 0 && (
                  <span className={cx(!compact ? styles.badge : styles.badgeDot, on && styles.badgeOn)}>{badge > 99 ? "99+" : badge}</span>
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

  const footerOffset = portalNavGroups.reduce((sum, group) => sum + group.items.length, 0);
  const footerOffsets = portalFooterGroups.map((_, g) =>
    portalFooterGroups.slice(0, g).reduce((sum, group) => sum + group.items.length, footerOffset),
  );

  const accountOffsets = portalAccountGroups.map((_, g) =>
    portalAccountGroups.slice(0, g).reduce((sum, group) => sum + group.items.length, 0),
  );

  const brandLabel = accountOpen ? "Close account menu" : "Open account menu";

  return (
    <div className={styles.frame}>
      <nav aria-label="Client portal" className={cx(styles.root, collapsed && styles.rootCollapsed)}>
        <button
          type="button"
          onClick={() => setAccountPicked(!accountOpen)}
          aria-expanded={accountOpen}
          aria-controls="portal-account-panel"
          aria-label={`${client.name}: ${brandLabel.toLowerCase()}`}
          title={brandLabel}
          className={cx(styles.brand, accountOpen && styles.brandOn, !expanded && styles.brandCompact)}
        >
          <span className={styles.logo}>{client.initials}</span>
          {expanded && (
            <>
              <span className={cx(styles.stack, styles.fade)}>
                <span className={styles.brandName}>{client.name}</span>
                <span className={styles.brandSub}>Client portal</span>
              </span>
              <Icon name="chevronRight" size={16} strokeWidth={2} className={cx(styles.brandCaret, accountOpen && styles.brandCaretOn)} />
            </>
          )}
        </button>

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

        <div className={styles.groups}>{portalNavGroups.map((group, g) => renderGroup(group, offsets[g], collapsed))}</div>

        <span className={styles.spacer} />

        <div className={cx(styles.groups, styles.footerGroups)}>
          {portalFooterGroups.map((group, g) => renderGroup(group, footerOffsets[g], collapsed))}
        </div>

        <div className={styles.user}>
          <button
            type="button"
            onClick={() => setAccountPicked(!accountOpen)}
            aria-expanded={accountOpen}
            aria-controls="portal-account-panel"
            aria-label={`${user.name}: ${brandLabel.toLowerCase()}`}
            title={brandLabel}
            className={cx(styles.userButton, accountOpen && styles.brandOn, !expanded && styles.brandCompact)}
          >
            <Avatar name={user.name} initials={user.initials} tone="sky" size="lg" online className={styles.userAvatar} />
            {expanded && (
              <span className={cx(styles.stack, styles.fade)}>
                <span className={styles.userName}>{user.name}</span>
                <span className={styles.brandSub}>{user.role}</span>
              </span>
            )}
          </button>
          {expanded && accountAction}
        </div>
      </nav>

      <nav
        id="portal-account-panel"
        aria-label={`${client.name} account`}
        className={cx(styles.panel, !accountOpen && styles.panelClosed)}
      >
        {accountOpen && (
          <div className={styles.panelInner}>
            <div className={styles.panelHead}>
              <div className={styles.panelHeadRow}>
                <span className={styles.panelTitle}>Account</span>
                <button
                  type="button"
                  className={styles.panelClose}
                  onClick={() => setAccountPicked(false)}
                  aria-label="Close account menu"
                  title="Close account menu"
                >
                  <Icon name="chevronsLeft" size={16} strokeWidth={2} />
                </button>
              </div>
              <span className={styles.panelClient}>{client.name}</span>
              <span className={styles.panelDescription}>Your profile, connected apps and portal settings</span>
            </div>
            <div className={styles.groups}>
              {portalAccountGroups.map((group, g) => renderGroup(group, accountOffsets[g], false))}
            </div>
          </div>
        )}
      </nav>
    </div>
  );
}
