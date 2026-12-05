import Link from "next/link";
import { Card } from "@/components/ui/Card";
import type { UpcomingItem } from "../types";
import styles from "./AnnouncementsAside.module.scss";

type AnnouncementsAsideProps = { upcoming: UpcomingItem[]; notificationEmail: string; settingsHref: string };

export function AnnouncementsAside({ upcoming, notificationEmail, settingsHref }: AnnouncementsAsideProps) {
  return (
    <>
      {upcoming.length > 0 && (
      <Card className={`${styles.card} u-slide u-delay-3`}>
        <h2 className={styles.title}>Coming up</h2>
        <ul className={styles.list}>
          {upcoming.map((item) => (
            <li key={item.id} className={styles.item}>
              <span className={styles.date}>
                <span className={styles.month}>{item.month}</span>
                <span className={styles.day}>{item.day}</span>
              </span>
              <span className={styles.text}>
                <span className={styles.itemTitle}>{item.title}</span>
                <span className={styles.sub}>{item.sub}</span>
              </span>
            </li>
          ))}
        </ul>
      </Card>
      )}
      <Card className={`${styles.card} ${styles.notice} u-slide u-delay-4`}>
        <h2 className={styles.title}>How you hear from us</h2>
        <span className={styles.copy}>
          Announcements also go to {notificationEmail}. Change this in Settings › Notifications.
        </span>
        <Link href={settingsHref} className={styles.link}>
          Notification settings →
        </Link>
      </Card>
    </>
  );
}
