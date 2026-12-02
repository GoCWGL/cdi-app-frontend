"use client";

import { useState, type ReactNode } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { UnderlineTabs } from "@/components/ui/UnderlineTabs";
import type { Announcement, AnnouncementCategory } from "../types";
import { AnnouncementCard } from "./AnnouncementCard";
import styles from "./AnnouncementsFeed.module.scss";

type Filter = "All" | "Unread" | "Campaigns" | "Reports" | "Service updates";

const filterCategory: Partial<Record<Filter, AnnouncementCategory>> = {
  Campaigns: "Campaign",
  Reports: "Report",
  "Service updates": "Service update",
};

const filters: Filter[] = ["All", "Unread", "Campaigns", "Reports", "Service updates"];

type AnnouncementsFeedProps = {
  announcements: Announcement[];
  /** Server-rendered sidebar content. */
  aside: ReactNode;
};

/** Filterable announcement list with read/unread state (local until the API persists it). */
export function AnnouncementsFeed({ announcements, aside }: AnnouncementsFeedProps) {
  const [filter, setFilter] = useState<Filter>("All");
  const [read, setRead] = useState<Record<string, boolean>>({});

  const isUnread = (a: Announcement) => a.unread && !read[a.id];
  const unreadCount = announcements.filter(isUnread).length;
  const items = announcements.filter((a) => {
    if (filter === "All") return true;
    if (filter === "Unread") return isUnread(a);
    return a.category === filterCategory[filter];
  });

  const markAllRead = () => setRead(Object.fromEntries(announcements.map((a) => [a.id, true])));

  return (
    <>
      <PageHeader
        title="Announcements"
        description="Updates from your Champion Dentists & Doctors team: campaigns, reports and service news."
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
              onMarkRead={() => setRead((prev) => ({ ...prev, [announcement.id]: true }))}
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
