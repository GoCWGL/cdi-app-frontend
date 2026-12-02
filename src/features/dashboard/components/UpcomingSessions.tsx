import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import type { Tone } from "@/components/ui/tone";
import type { SessionType, UpcomingSession } from "../types";
import styles from "./UpcomingSessions.module.scss";

const typeTone: Record<SessionType, Tone> = { Video: "info", Call: "violet", "In person": "success" };

export function UpcomingSessions({ sessions }: { sessions: UpcomingSession[] }) {
  return (
    <Card lift className={`${styles.card} u-rise u-delay-4`}>
      {/* TODO(routes): point at the calendar once that module exists. */}
      <CardHeader title="Upcoming sessions" className={styles.header} aside={<span className={styles.soon}>Calendar →</span>} />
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
    </Card>
  );
}
