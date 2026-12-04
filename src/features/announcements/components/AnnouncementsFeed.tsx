"use client";

import { useState, type ReactNode } from "react";
import { markAnnouncementsRead } from "../actions/mark-read";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { UnderlineTabs } from "@/components/ui/UnderlineTabs";
import type { Announcement, AnnouncementCategory } from "../types";
import { AnnouncementCard } from "./AnnouncementCard";
import styles from "./AnnouncementsFeed.module.scss";

type Filter = "All" | "Unread" | "Leads" | "Social posts" | "Billing";

const filterCategory: Partial<Record<Filter, AnnouncementCategory>> = {
  Leads: "Leads",
  "Social posts": "Social post",
  Billing: "Billing",
};

const filters: Filter[] = ["All", "Unread", "Leads", "Social posts", "Billing"];

type AnnouncementsFeedProps = {
  announcements: Announcement[];
  /** Server-rendered sidebar content. */
  aside: ReactNode;
  /** True for the client themself: "Mark as read" is saved. An admin viewing the portal only hides it locally. */
  canMarkRead: boolean;
};

/** Filterable announcement list; read state is saved for the client. */
export function AnnouncementsFeed({ announcements, aside, canMarkRead }: AnnouncementsFeedProps) {
  const [filter, setFilter] = useState<Filter>("All");
  const [read, setRead] = useState<Record<string, boolean>>({});

  const isUnread = (a: Announcement) => a.unread && !read[a.id];
  const unreadCount = announcements.filter(isUnread).length;
  const items = announcements.filter((a) => {
    if (filter === "All") return true;
    if (filter === "Unread") return isUnread(a);
    return a.category === filterCategory[filter];
  });

  // Hide the "New" state at once, then save it for the client.
  const markRead = (ids: string[]) => {
    if (ids.length === 0) return;
    setRead((prev) => ({ ...prev, ...Object.fromEntries(ids.map((id) => [id, true])) }));
    if (canMarkRead) void markAnnouncementsRead(ids);
  };
  const markAllRead = () => markRead(announcements.filter(isUnread).map((a) => a.id));

  return (
    <>
      <PageHeader
        title="Announcements"
        description="Updates from your Champion Dentists & Doctors team on your leads, social posts and billing."
        actions={
          <Button variant="glass" icon="checkDouble" onClick={markAllRead}>
            Mark all as read
          </Button>
        }
      />

      <UnderlineTabs
        ariaLabel="Filter announcements"
        className="u-rise u-delay-2"
        value={filter}
        onChange={setFilter}
        tabs={filters.map((f) => ({
          value: f,
          label: f,
          ...(f === "Unread" && unreadCount > 0 ? { count: unreadCount, countStyle: "primary" as const } : {}),
        }))}
      />

      <div className={styles.layout}>
        <div className={styles.feed}>
          {items.map((announcement, i) => (
            <AnnouncementCard
              key={announcement.id}
              announcement={announcement}
              unread={isUnread(announcement)}
              onMarkRead={() => markRead([announcement.id])}
              delayMs={150 + i * 80}
            />
          ))}
          {items.length === 0 && (
            <Card className="u-rise">
              <EmptyState title="You’re all caught up" description="New updates from your Champion Dentists & Doctors team will appear here." />
            </Card>
          )}
        </div>
        <aside className={styles.aside}>{aside}</aside>
      </div>
    </>
  );
}
