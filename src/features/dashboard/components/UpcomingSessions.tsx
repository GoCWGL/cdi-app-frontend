import { Badge } from "@/components/ui/Badge";
import type { Tone } from "@/components/ui/tone";
import type { SessionType, UpcomingSession } from "../types";
import { Panel } from "@/components/ui/Panel";
import styles from "./UpcomingSessions.module.scss";

const typeTone: Record<SessionType, Tone> = { Video: "info", Call: "violet", "In person": "success" };

export function UpcomingSessions({ sessions }: { sessions: UpcomingSession[] }) {
  return (
    <Panel
      title="Upcoming sessions"
      subtitle={`${sessions.length} scheduled`}
      // TODO(routes): point at the calendar once that module exists.
      aside={<span className={styles.soon}>Calendar →</span>}
      flush
      delay={4}
    >
      <ul className={styles.list}>
        {sessions.map((session) => (
          <li key={session.id} className={styles.row}>
            <span className={styles.time}>
              {session.time}
              <span className={styles.day}>{session.day}</span>
            </span>
            <span className={styles.text}>
              <span className={styles.title}>{session.title}</span>
              <span className={styles.who}>{session.who}</span>
            </span>
            <Badge tone={typeTone[session.type]} size="sm">
              {session.type}
            </Badge>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
