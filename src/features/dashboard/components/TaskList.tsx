"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { Icon } from "@/components/ui/Icon";
import { Panel } from "@/components/ui/Panel";
import { routes } from "@/config/routes";
import { setTaskStatus } from "@/features/operations/actions/tasks";
import { CompleteTaskDialog } from "@/features/operations/components/CompleteTaskDialog";
import { cx } from "@/utils/cx";
import type { DashboardTask } from "../types";
import styles from "./TaskList.module.scss";

type TaskListProps = {
  tasks: DashboardTask[];
  /** Can tick tasks off (has the Tasks area); otherwise the list is read-only. */
  canManage: boolean;
  /** Unread notifications, for the "new" hint in the header. */
  unread: number;
};

/** Tasks teammates assigned to the signed-in admin, most urgent first. */
export function TaskList({ tasks: initial, canManage, unread }: TaskListProps) {
  const [tasks, setDone] = useOptimistic(initial, (state, change: { id: string; done: boolean }) =>
    state.map((t) => (t.id === change.id ? { ...t, done: change.done } : t)),
  );
  const [, startTransition] = useTransition();
  const doneCount = tasks.filter((t) => t.done).length;

  const [confirming, setConfirming] = useState<DashboardTask | null>(null);

  const save = (task: DashboardTask, done: boolean) =>
    startTransition(async () => {
      setDone({ id: task.id, done });
      await setTaskStatus(task.id, done ? "Done" : "To do");
    });
  // Completing asks first; reopening doesn't.
  const toggle = (task: DashboardTask) => (task.done ? save(task, false) : setConfirming(task));

  return (
    <>
      <CompleteTaskDialog
        task={confirming}
        onCancel={() => setConfirming(null)}
        onConfirm={(t) => {
          setConfirming(null);
          save(t, true);
        }}
      />
      <Panel
        title="Assigned to you"
        subtitle={tasks.length ? `${doneCount} of ${tasks.length} done` : "Nothing on your plate"}
        aside={
          unread > 0 ? (
            <Link href={routes.admin.notifications} className={styles.newPill}>
              <Icon name="bell" size={12} strokeWidth={2.2} />
              {unread} new
            </Link>
          ) : !canManage && tasks.length ? (
            <span className={styles.meter} aria-hidden="true">
              <span className={styles.meterFill} style={{ width: `${(doneCount / tasks.length) * 100}%` }} />
            </span>
          ) : undefined
        }
        // Shown when there's no unread pill (Panel's aside takes its place).
        action={canManage ? { label: "All tasks →", href: routes.admin.tasks } : undefined}
        flush
        delay={4}
      >
        {tasks.length === 0 ? (
          <div className={styles.empty}>
            <span className={styles.emptyIcon} aria-hidden="true">
              <Icon name="checkCircle" size={20} strokeWidth={2} />
            </span>
            <span className={styles.emptyTitle}>You’re all clear</span>
            <span className={styles.emptyText}>Tasks a teammate assigns to you will appear here.</span>
          </div>
        ) : (
          tasks.map((task) => {
            const late = !task.done && task.dueState === "overdue";
            const today = !task.done && task.dueState === "today";
            const content = (
              <>
                <span className={styles.text}>
                  <span className={cx(styles.title, task.done && styles.titleDone)}>{task.title}</span>
                  <span className={styles.meta}>
                    <span className={cx(styles.due, late && styles.late, today && styles.today)}>{task.due}</span>
                    {task.relatedTo && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className={styles.related}>{task.relatedTo}</span>
                      </>
                    )}
                  </span>
                </span>
                <span className={cx(styles.priority, styles[`p${task.priority}`])} title={`${task.priority} priority`}>
                  <span className={styles.priorityDot} aria-hidden="true" />
                  {task.priority}
                </span>
              </>
            );
            return canManage ? (
              <label key={task.id} className={styles.row}>
                <input type="checkbox" checked={task.done} onChange={() => toggle(task)} className={styles.checkbox} aria-label={`Mark “${task.title}” ${task.done ? "not done" : "done"}`} />
                {content}
              </label>
            ) : (
              <div key={task.id} className={styles.row}>
                <span className={cx(styles.statusDot, task.done && styles.statusDone)} title={task.status} aria-hidden="true" />
                {content}
              </div>
            );
          })
        )}
      </Panel>
    </>
  );
}
