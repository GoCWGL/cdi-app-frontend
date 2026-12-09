"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment, useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { PanelToggleIcon } from "@/components/ui/PanelToggleIcon";
import cdiFavicon from "@/assets/brand/cdi-favicon.png";
import { cx } from "@/utils/cx";
import { canOpen, type Access } from "@/lib/auth/access";
import { startNavigationProgress } from "./NavigationProgress";
import { accountGroup as fullAccountGroup, sidebarGroups as fullSidebarGroups, type SidebarGroup } from "./sidebar-nav";
import styles from "./Sidebar.module.scss";

export type SidebarProps = {
  plan: "Growth" | "Premium";
  workspace: { name: string; initials: string };
  user: { name: string; initials: string; role: string };
  /** Rendered at the foot of the Account panel (opened from the avatar), e.g. a sign-out button. */
  accountAction?: ReactNode;
  /** The signed-in admin's role and features: pages they can't open are left out. */
  access: Access;
  /** Counts shown beside pages, keyed by href (e.g. open tasks); hidden when zero. */
  badges?: Record<string, number>;
};

/** Lets a name break only after its first word, e.g. "Champion" / "Dentists & Doctors". */
function keepTailTogether(name: string): string {
  const [first, ...rest] = name.trim().split(/\s+/);
  return rest.length ? `${first} ${rest.join("\u00A0")}` : first;
}

/** The group with only the pages `access` can open; null when none are left. */
function visible(group: SidebarGroup, access: Access): SidebarGroup | null {
  const items = group.items.filter((item) => !item.href || canOpen(access, item.href));
  return items.length ? { ...group, items } : null;
}

/**
 * Admin CRM navigation: an icon rail of module groups plus a collapsible
 * panel listing the selected group's pages. Client Component because the
 * selected group and collapsed state are interactive UI state.
 */
export function Sidebar({ plan, workspace, user, accountAction, access, badges = {} }: SidebarProps) {
  const sidebarGroups = fullSidebarGroups.map((g) => visible(g, access)).filter((g): g is SidebarGroup => g !== null);
  const accountGroup = visible(fullAccountGroup, access) ?? { ...fullAccountGroup, items: [] };
  const pathname = usePathname();
  const router = useRouter();
  const isGrowth = plan !== "Premium";

  const allGroups = [...sidebarGroups, accountGroup];
  // A page's group, also for pages below one of its links (a client's profile under Clients).
  const ownsPath = (href?: string) => !!href && (href === pathname || (href !== "/admin" && pathname.startsWith(`${href}/`)));
  const homeGroupId =
    allGroups.find((group) => group.items.some((item) => item.href === pathname))?.id ??
    allGroups.find((group) => group.items.some((item) => ownsPath(item.href)))?.id ??
    sidebarGroups[0].id;

  const [pickedGroupId, setPickedGroupId] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);

  const selectedId = pickedGroupId ?? homeGroupId;
  const selected = allGroups.find((group) => group.id === selectedId) ?? sidebarGroups[0];
  const accountOn = selected === accountGroup;

  const pickGroup = (id: string) => {
    const isSelected = id === selectedId;
    setPickedGroupId(id);
    setCollapsed(isSelected && !collapsed);

    // Opening a main-menu group also opens its first page, unless a page of that group is already showing.
    const group = sidebarGroups.find((g) => g.id === id);
    if (!group || isSelected || group.items.some((item) => item.href === pathname)) return;
    const first = group.items.find((item) => item.href && !(item.premium && isGrowth));
    if (first?.href) {
      startNavigationProgress();
      router.push(first.href);
    }
  };

  /** A group with a single page (Dashboard, Contacts) links straight to it and has no menu panel. */
  const directHref = (group: (typeof allGroups)[number]) => (group.items.length === 1 ? group.items[0].href : undefined);
  const hasPanel = !directHref(selected);
  const panelHidden = collapsed || !hasPanel;

  const toggleLabel = collapsed ? "Show menu panel" : "Hide menu panel";

  return (
    <div className={styles.root}>
      <nav aria-label="Modules" className={styles.rail}>
        <button type="button" className={styles.workspace} aria-label={`Switch workspace: ${workspace.name}`} title={workspace.name}>
          <span className={styles.workspaceLogo}>
            <Image src={cdiFavicon} alt="" width={30} height={30} priority className={styles.workspaceMark} />
          </span>
          <span className={styles.workspaceText}>
            <span className={styles.workspaceName}>{keepTailTogether(workspace.name)}</span>
            <span className={styles.workspaceSub}>Admin portal</span>
          </span>
        </button>

        <div className={styles.railScroll}>
          {sidebarGroups.map((group, i) => {
            const on = group.id === selectedId;
            const href = directHref(group);
            const railCount = href ? (badges[href] ?? 0) : 0;
            const inner = (
              <>
                <span className={styles.railIcon}>
                  <Icon name={group.icon} size={19} />
                  {railCount > 0 && (
                    <span className={styles.railBadge}>
                      {railCount > 99 ? "99+" : railCount}
                      <span className="sr-only"> new</span>
                    </span>
                  )}
                </span>
                <span className={styles.railLabel}>{group.short}</span>
                {group.premium && isGrowth && <span aria-hidden="true" className={styles.premiumDot} />}
              </>
            );
            const startsCategory = group.category && group.category !== sidebarGroups[i - 1]?.category;
            const heading = startsCategory && (
              <span className={cx(styles.railHeading, i === 0 && styles.railHeadingFirst)}>{group.category}</span>
            );
            if (href) {
              return (
                <Fragment key={group.id}>
                  {heading}
                  <Link
                    href={href}
                    onClick={() => setPickedGroupId(null)}
                    aria-current={href === pathname ? "page" : undefined}
                    title={group.label}
                    className={cx(styles.railButton, on && styles.railButtonOn)}
                  >
                    {inner}
                  </Link>
                </Fragment>
              );
            }
            return (
              <Fragment key={group.id}>
                {heading}
                <button
                  type="button"
                  onClick={() => pickGroup(group.id)}
                  aria-label={group.label}
                  aria-pressed={on}
                  title={group.label}
                  className={cx(styles.railButton, on && styles.railButtonOn)}
                >
                  {inner}
                </button>
              </Fragment>
            );
          })}
        </div>

        <div className={styles.railFooter}>
          {hasPanel && (
            <button
              type="button"
              className={styles.footerLink}
              onClick={() => setCollapsed(!collapsed)}
              aria-expanded={!collapsed}
              aria-controls="sidebar-panel"
            >
              <PanelToggleIcon collapsed={collapsed} />
              <span>{toggleLabel}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => pickGroup(accountGroup.id)}
            aria-label={`Account: ${user.name}`}
            aria-pressed={accountOn}
            title={`${user.name} · ${user.role}`}
            className={cx(styles.account, accountOn && styles.accountOn)}
          >
            <Avatar name={user.name} initials={user.initials} tone="indigo" size="md" online />
            <span className={styles.accountText}>
              <span className={styles.accountName}>{user.name}</span>
              <span className={styles.accountRole}>{user.role}</span>
            </span>
            <Icon name="chevronRight" size={16} strokeWidth={2} className={styles.accountCaret} />
          </button>
        </div>
      </nav>

      <nav id="sidebar-panel" aria-label={`${selected.label} menu`} className={cx(styles.panel, panelHidden && styles.collapsed)}>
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
                <button
                  type="button"
                  className={styles.hide}
                  onClick={() => setCollapsed(true)}
                  aria-label="Hide menu panel"
                  title="Hide menu panel"
                >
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
                    {!!item.href && (badges[item.href] ?? 0) > 0 && !locked && <span className={styles.itemBadge}>{badges[item.href] > 99 ? "99+" : badges[item.href]}</span>}
                    {locked && <Icon name="lock" size={14} strokeWidth={2} label="Available on Premium" />}
                  </>
                );
                const link =
                  item.href && !locked ? (
                    <Link href={item.href} aria-current={current ? "page" : undefined} className={className} style={style}>
                      {content}
                    </Link>
                  ) : (
                    <span aria-disabled="true" title={locked ? "Available on Premium" : "Coming soon"} className={className} style={style}>
                      {content}
                    </span>
                  );
                const startsSection = item.section && item.section !== selected.items[i - 1]?.section;
                return (
                  <Fragment key={item.label}>
                    {startsSection && (
                      <span className={cx(styles.section, i === 0 && styles.sectionFirst)} style={style}>
                        {item.section}
                      </span>
                    )}
                    {link}
                  </Fragment>
                );
              })}
            </div>

            {accountOn && accountAction && <div className={styles.accountAction}>{accountAction}</div>}
          </div>
        </div>
      </nav>
    </div>
  );
}
