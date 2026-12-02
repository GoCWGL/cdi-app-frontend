"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type CSSProperties, type ReactNode } from "react";
import { routes } from "@/config/routes";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { PanelToggleIcon } from "@/components/ui/PanelToggleIcon";
import { cx } from "@/utils/cx";
import { sidebarGroups } from "./sidebar-nav";
import styles from "./Sidebar.module.scss";

export type SidebarProps = {
  plan: "Growth" | "Premium";
  workspace: { name: string; initials: string };
  user: { name: string; initials: string; role: string };
  /** Rendered under the account avatar, e.g. a sign-out button. */
  accountAction?: ReactNode;
};

/**
 * Admin CRM navigation: an icon rail of module groups plus a collapsible
 * panel listing the selected group's pages. Client Component because the
 * selected group and collapsed state are interactive UI state.
 */
export function Sidebar({ plan, workspace, user, accountAction }: SidebarProps) {
  const pathname = usePathname();
  const isGrowth = plan !== "Premium";

  const homeGroupId =
    sidebarGroups.find((group) => group.items.some((item) => item.href === pathname))?.id ?? sidebarGroups[0].id;

  const [pickedGroupId, setPickedGroupId] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);

  const selectedId = pickedGroupId ?? homeGroupId;
  const selectedIndex = sidebarGroups.findIndex((group) => group.id === selectedId);
  const selected = sidebarGroups[selectedIndex];

  const pickGroup = (id: string) => {
    const isSelected = id === selectedId;
    setPickedGroupId(id);
    setCollapsed(isSelected && !collapsed);
  };

  const toggleLabel = collapsed ? "Show menu panel" : "Hide menu panel";

  return (
    <div className={styles.root}>
      <nav aria-label="Modules" className={styles.rail}>
        <button
          type="button"
          className={styles.workspace}
          aria-label={`Switch workspace: ${workspace.name}`}
          title={workspace.name}
        >
          {workspace.initials}
        </button>
        <span aria-hidden="true" className={styles.separator} />

        <div className={styles.railScroll} style={{ "--sb-index": selectedIndex } as CSSProperties}>
          <span aria-hidden="true" className={styles.indicator} />
          <span aria-hidden="true" className={styles.indicatorBar} />
          {sidebarGroups.map((group) => {
            const on = group.id === selectedId;
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => pickGroup(group.id)}
                aria-label={group.label}
                aria-pressed={on}
                title={group.label}
                className={cx(styles.railButton, on && styles.railButtonOn)}
              >
                <Icon name={group.icon} />
                <span aria-hidden="true" className={styles.railLabel}>
                  {group.short}
                </span>
                {group.premium && isGrowth && <span aria-hidden="true" className={styles.premiumDot} />}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className={styles.toggle}
          onClick={() => setCollapsed(!collapsed)}
          aria-label={toggleLabel}
          aria-expanded={!collapsed}
          aria-controls="sidebar-panel"
          title={toggleLabel}
        >
          <PanelToggleIcon collapsed={collapsed} />
        </button>
        <a href="mailto:support@championdentists.com" aria-label="Help & Support" title="Help & Support" className={styles.railIcon}>
          <Icon name="help" />
        </a>
        <button type="button" aria-label={`Account: ${user.name}`} title={`${user.name} · ${user.role}`} className={styles.account}>
          <Avatar name={user.name} initials={user.initials} tone="indigo" size="lg" online />
        </button>
        {accountAction}
      </nav>

      <nav id="sidebar-panel" aria-label={`${selected.label} menu`} className={cx(styles.panel, collapsed && styles.collapsed)}>
        <div className={styles.panelInner}>
          <div key={selected.id} className={styles.group}>
            <div className={styles.head}>
              <div className={styles.headRow}>
                <h2 className={styles.groupTitle}>{selected.label}</h2>
                {selected.premium && isGrowth && (
                  <Badge tone="violet" size="sm">
                    Premium
                  </Badge>
                )}
                <span className={styles.spacer} />
                <button type="button" className={styles.hide} onClick={() => setCollapsed(true)} aria-label="Hide menu panel" title="Hide menu panel">
                  <Icon name="chevronsLeft" size={16} strokeWidth={2} />
                </button>
              </div>
              <span className={styles.groupDescription}>{selected.description}</span>
            </div>

            <div className={styles.items}>
              {selected.items.map((item, i) => {
                const locked = !!item.premium && isGrowth;
                const current = !!item.href && item.href === pathname;
                const className = cx(styles.item, current && styles.itemOn, locked && styles.itemLocked);
                const style = { animationDelay: `${i * 45}ms` };
                const content = (
                  <>
                    <Icon name={item.icon} size={18} />
                    <span className={styles.itemLabel}>{item.label}</span>
                    {item.badge && !locked && <span className={styles.itemBadge}>{item.badge}</span>}
                    {locked && <Icon name="lock" size={14} strokeWidth={2} label="Available on Premium" />}
                  </>
                );
                return item.href && !locked ? (
                  <Link key={item.label} href={item.href} aria-current={current ? "page" : undefined} className={className} style={style}>
                    {content}
                  </Link>
                ) : (
                  <span key={item.label} aria-disabled="true" title={locked ? "Available on Premium" : "Coming soon"} className={className} style={style}>
                    {content}
                  </span>
                );
              })}
            </div>
          </div>

          <div className={styles.planCard}>
            <div className={styles.planRow}>
              <span className={styles.planName}>{isGrowth ? "Growth CRM" : "Premium CRM"}</span>
              <Badge tone="success" size="sm">
                Active
              </Badge>
            </div>
            <span className={styles.planNote}>
              {isGrowth
                ? "Courses, advanced automation and custom modules unlock on Premium."
                : "All modules enabled for this workspace."}
            </span>
            {isGrowth && (
              <Link href={routes.packages} className={styles.planLink}>
                Compare packages →
              </Link>
            )}
            <span className={styles.powered}>Powered by Champion Dentists & Doctors</span>
          </div>
        </div>
      </nav>
    </div>
  );
}
