import { Timeline } from "@/components/ui/Timeline";
import type { ActivityEvent } from "../types";
import { Panel } from "@/components/ui/Panel";
import styles from "./ActivityFeed.module.scss";

export function ActivityFeed({ events }: { events: ActivityEvent[] }) {
  return (
    <Panel title="Recent activity" subtitle="Across your workspace" delay={4}>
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
    </Panel>
  );
}
