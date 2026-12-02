import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { Timeline } from "@/components/ui/Timeline";
import type { ActivityEvent } from "../types";
import styles from "./ActivityFeed.module.scss";

export function ActivityFeed({ events }: { events: ActivityEvent[] }) {
  return (
    <Card lift className={`${styles.card} u-rise u-delay-4`}>
      <CardHeader title="Recent activity" className={styles.header} />
      <Timeline
        emphasis
        items={events.map((event) => ({
          id: event.id,
          tone: event.tone,
          meta: event.when,
          content: (
            <>
              <strong className={styles.who}>{event.who}</strong> {event.what}
            </>
          ),
        }))}
      />
    </Card>
  );
}
