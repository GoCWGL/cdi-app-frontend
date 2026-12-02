"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import type { Tone } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import type { DashboardTask, TaskPriority } from "../types";
import styles from "./TaskList.module.scss";

const priorityTone: Record<TaskPriority, Tone> = { High: "danger", Medium: "warning", Low: "neutral" };

/** Checkable task list. Completion is local UI state until a tasks API exists. */
export function TaskList({ tasks }: { tasks: DashboardTask[] }) {
  const [done, setDone] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(tasks.map((task) => [task.id, task.done])),
  );
  const doneCount = Object.values(done).filter(Boolean).length;

  return (
    <Card lift className={`${styles.card} u-rise u-delay-4`}>
      <CardHeader
        title="Pending tasks"
        className={styles.header}
        aside={<span className={styles.progress}>{`${doneCount} of ${tasks.length} done`}</span>}
      />
      {tasks.map((task) => (
        <label key={task.id} className={styles.row}>
          <input
            type="checkbox"
            checked={!!done[task.id]}
            onChange={() => setDone((prev) => ({ ...prev, [task.id]: !prev[task.id] }))}
            className={styles.checkbox}
          />
          <span className={styles.text}>
            <span className={cx(styles.title, done[task.id] && styles.titleDone)}>{task.title}</span>
            <span className={styles.due}>{task.due}</span>
          </span>
          <Badge tone={priorityTone[task.priority]} size="sm">
            {task.priority}
          </Badge>
        </label>
      ))}
    </Card>
  );
}
