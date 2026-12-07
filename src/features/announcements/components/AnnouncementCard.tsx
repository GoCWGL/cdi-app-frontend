import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dot } from "@/components/ui/Dot";
import { Icon } from "@/components/ui/Icon";
import type { Tone } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import { categoryLabel, type Announcement, type AnnouncementCategory } from "../types";
import styles from "./AnnouncementCard.module.scss";

const categoryTone: Record<AnnouncementCategory, Tone> = {
  Leads: "info",
  "Social post": "pink",
  Billing: "green",
};

type AnnouncementCardProps = {
  announcement: Announcement;
  unread: boolean;
  onMarkRead: () => void;
  delayMs: number;
};

export function AnnouncementCard({ announcement, unread, onMarkRead, delayMs }: AnnouncementCardProps) {
  return (
    <Card
      as="article"
      padding="none"
      lift
      delayMs={delayMs}
      className={cx(styles.card, announcement.pinned && styles.pinned, unread && styles.unread)}
    >
      <div className={styles.meta}>
        <Badge tone={categoryTone[announcement.category]}>{categoryLabel[announcement.category]}</Badge>
        {announcement.pinned && (
          <span className={styles.pin}>
            <Icon name="pin" size={13} strokeWidth={2} />
            Pinned
          </span>
        )}
        <span className={styles.date}>{announcement.date}</span>
        <span className={styles.spacer} />
        {unread && (
          <span className={styles.new}>
            <Dot tone="info" />
            New
          </span>
        )}
      </div>
      <h2 className={styles.title}>{announcement.title}</h2>
      <p className={styles.body}>{announcement.body}</p>
      <div className={styles.footer}>
        <span className={styles.from}>
          <Avatar name={announcement.from} initials="Go" tone="orange" size="sm" />
          {announcement.from}
        </span>
        <span className={styles.spacer} />
        {unread && (
          <Button size="sm" onClick={onMarkRead} className={styles.footerButton}>
            Mark as read
          </Button>
        )}
        {announcement.cta && (
          announcement.ctaHref ? (
            <Button variant="primary" size="sm" className={styles.footerButton} href={announcement.ctaHref}>
              {announcement.cta}
            </Button>
          ) : (
            <Button variant="primary" size="sm" className={styles.footerButton}>
              {announcement.cta}
            </Button>
          )
        )}
      </div>
    </Card>
  );
}
