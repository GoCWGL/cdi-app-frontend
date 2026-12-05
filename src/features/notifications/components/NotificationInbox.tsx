"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import type { IconName } from "@/assets/icons/paths";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { avatarToneFor } from "@/components/ui/tone";
import { UnderlineTabs } from "@/components/ui/UnderlineTabs";
import { cx } from "@/utils/cx";
import { markAllNotificationsRead, markNotificationRead } from "../actions/notifications";
import { dayGroup, relativeTime, useNowMinute, type DayGroup } from "../lib/time";
import type { AppNotification, Inbox } from "../types";
import styles from "./NotificationInbox.module.scss";

type Filter = "all" | "unread";
type Change = { id: string } | { all: true };

const kindMeta: Record<string, { icon: IconName; label: string }> = {
  task_assigned: { icon: "checkSquare", label: "Task assigned" },
};

const groupOrder: DayGroup[] = ["Today", "Yesterday", "Earlier"];

/** The inbox list: All / Unread tabs, day groups, and read state saved as you open notices. */
export function NotificationInbox({ inbox }: { inbox: Inbox }) {
  const [items, markRead] = useOptimistic(inbox.items, (state, change: Change) =>
    state.map((n) => ("all" in change || n.id === change.id ? { ...n, read: true } : n)),
  );
  const [filter, setFilter] = useState<Filter>("all");
  const [pending, startTransition] = useTransition();
  const now = useNowMinute();

  const unread = items.filter((n) => !n.read).length;
  const shown = filter === "unread" ? items.filter((n) => !n.read) : items;

  const open = (n: AppNotification) => {
    if (n.read) return;
    startTransition(async () => {
      markRead({ id: n.id });
      await markNotificationRead(n.id);
    });
  };

  const readAll = () =>
    startTransition(async () => {
      markRead({ all: true });
      await markAllNotificationsRead();
    });

  const groups = groupOrder
    .map((g) => ({ label: g, items: now === null ? (g === "Today" ? shown : []) : shown.filter((n) => dayGroup(n.createdAt, now) === g) }))
    .filter((g) => g.items.length > 0);

  return (
    <>
      <UnderlineTabs
        ariaLabel="Notification filter"
        className="u-rise u-delay-2"
        value={filter}
        onChange={setFilter}
        tabs={[
          { value: "all", label: "All", count: items.length },
          { value: "unread", label: "Unread", count: unread, countStyle: "primary" },
        ]}
        trailing={
          <Button variant="outline" size="sm" icon="checkDouble" onClick={readAll} disabled={unread === 0 || pending}>
            Mark all as read
          </Button>
        }
      />

      <Card padding="none" className={cx(styles.card, "u-rise u-delay-3")}>
        {shown.length === 0 ? (
          <div className={styles.empty} role="status">
            <span className={styles.emptyIcon} aria-hidden="true">
              <Icon name="bell" size={22} strokeWidth={2} />
            </span>
            <span className={styles.emptyTitle}>{filter === "unread" ? "You’re all caught up" : "No notifications yet"}</span>
            <span className={styles.emptyText}>
              {filter === "unread" ? "Nothing new since you last checked." : "When a teammate assigns you a task, you’ll see it here."}
            </span>
          </div>
        ) : (
          groups.map((group) => (
            <section key={group.label} aria-label={now === null ? "Notifications" : group.label}>
              {now !== null && <h2 className={styles.groupHead}>{group.label}</h2>}
              <ul className={styles.list}>
                {group.items.map((n) => {
                  const meta = kindMeta[n.kind] ?? { icon: "bell" as IconName, label: "Update" };
                  return (
                    <li key={n.id}>
                      <Link href={n.link || "/admin"} onClick={() => open(n)} className={cx(styles.item, !n.read && styles.unread)}>
                        <span className={styles.avatarWrap}>
                          {n.actorName ? (
                            <Avatar name={n.actorName} tone={avatarToneFor(n.actorName)} size="md" />
                          ) : (
                            <span className={styles.systemAvatar} aria-hidden="true">
                              <Icon name="bell" size={16} strokeWidth={2} />
                            </span>
                          )}
                          <span className={styles.kindIcon} aria-hidden="true">
                            <Icon name={meta.icon} size={11} strokeWidth={2.4} />
                          </span>
                        </span>
                        <span className={styles.body}>
                          <span className={styles.title}>{n.title}</span>
                          {n.body && <span className={styles.text}>{n.body}</span>}
                          <span className={styles.meta}>
                            <span className={styles.kind}>{meta.label}</span>
                            {now !== null && (
                              <>
                                <span aria-hidden="true">·</span>
                                <time dateTime={n.createdAt}>{relativeTime(n.createdAt, now)}</time>
                              </>
                            )}
                          </span>
                        </span>
                        <span className={styles.trail}>
                          {!n.read && (
                            <span className={styles.dot}>
                              <span className="sr-only">Unread</span>
                            </span>
                          )}
                          <Icon name="chevronRight" size={16} strokeWidth={2} className={styles.chevron} />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </Card>
    </>
  );
}
