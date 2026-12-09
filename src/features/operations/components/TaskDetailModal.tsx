"use client";

import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { avatarToneFor } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import type { Task, TaskStatus } from "../types";
import { TaskComments } from "./TaskComments";
import styles from "./TaskDetailModal.module.scss";

type TaskDetailModalProps = {
  /** The task shown; null keeps it closed. */
  task: Task | null;
  currentUserId: string;
  currentUserName: string;
  /** Super Admins can remove anyone's comment. */
  canModerate: boolean;
  onClose: () => void;
  onEdit: (task: Task) => void;
  /** Asks to complete (confirmed first) or reopen the task. */
  onToggleDone: (task: Task) => void;
  onTick: (task: Task, itemId: string, done: boolean) => void;
};

const statusTone: Record<TaskStatus, string> = {
  "To do": styles.sTodo,
  "In progress": styles.sProgress,
  Waiting: styles.sWaiting,
  Done: styles.sDone,
};

const longDate = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

/**
 * One task in full: the work (checklist and comments) on the left, its properties
 * and actions on the right. Editing opens the task form.
 */
export function TaskDetailModal({ task, currentUserId, currentUserName, canModerate, onClose, onEdit, onToggleDone, onTick }: TaskDetailModalProps) {
  const done = task?.status === "Done";
  const total = task?.checklist.length ?? 0;
  const ticked = task?.checklist.filter((i) => i.done).length ?? 0;
  const pct = total ? Math.round((ticked / total) * 100) : 0;
  const late = Boolean(task && !done && task.dueState === "overdue");
  const today = Boolean(task && !done && task.dueState === "today");

  return (
    <Modal
      open={Boolean(task)}
      onClose={onClose}
      size="wide"
      title={task?.title ?? "Task"}
      description={task?.relatedTo || undefined}
      icon={<IconTile icon={done ? "checkCircle" : "checkSquare"} tone={done ? "success" : "primary"} size="lg" variant="solid" />}
    >
      {task && (
        <div className={styles.layout}>
          {/* ---- The work ---- */}
          <div className={styles.main}>
            <div className={styles.chips}>
              <span className={cx(styles.status, statusTone[task.status])}>{task.status}</span>
              <span className={cx(styles.chip, styles[`p${task.priority}`])}>
                <span className={styles.dot} aria-hidden="true" />
                {task.priority} priority
              </span>
              {task.dueDate && (
                <span className={cx(styles.chip, late && styles.chipLate, today && styles.chipToday)}>
                  <Icon name={late ? "alert" : "calendar"} size={13} strokeWidth={2.2} />
                  {late ? "Overdue · " : today ? "Due today · " : "Due "}
                  {shortDate.format(new Date(`${task.dueDate}T00:00:00`))}
                </span>
              )}
            </div>

            <section className={styles.card} aria-labelledby="task-detail-description">
              <header className={styles.cardHead}>
                <span className={cx(styles.cardIcon, styles.cardIconNeutral)} aria-hidden="true">
                  <Icon name="file" size={15} strokeWidth={2.2} />
                </span>
                <h4 id="task-detail-description" className={styles.cardTitle}>
                  Description
                </h4>
              </header>
              {task.description ? (
                <p className={styles.description}>
                  <Linkified text={task.description} />
                </p>
              ) : (
                <button type="button" className={styles.emptyChecklist} onClick={() => onEdit(task)}>
                  <Icon name="plus" size={14} strokeWidth={2.4} />
                  Add details so the assignee knows exactly what to do
                </button>
              )}
            </section>

            <section className={styles.card} aria-labelledby="task-detail-checklist">
              <header className={styles.cardHead}>
                <span className={styles.cardIcon} aria-hidden="true">
                  <Icon name="list" size={15} strokeWidth={2.2} />
                </span>
                <h4 id="task-detail-checklist" className={styles.cardTitle}>
                  Checklist
                  {total === 0 && <span className={styles.optional}>Optional</span>}
                </h4>
                {total > 0 && (
                  <span className={styles.cardMeta}>
                    {ticked} of {total} · {pct}%
                  </span>
                )}
              </header>
              {total > 0 && (
                <div className={styles.bar} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Checklist progress">
                  <span className={cx(styles.barFill, pct === 100 && styles.barFull)} style={{ width: `${pct}%` }} />
                </div>
              )}
              {total === 0 ? (
                <button type="button" className={styles.emptyChecklist} onClick={() => onEdit(task)}>
                  <Icon name="plus" size={14} strokeWidth={2.4} />
                  Add subtasks if this task takes several steps
                </button>
              ) : (
                <ul className={styles.items}>
                  {task.checklist.map((item) => (
                    <li key={item.id}>
                      <label className={cx(styles.item, item.done && styles.itemDone)}>
                        <input type="checkbox" checked={item.done} onChange={(e) => onTick(task, item.id, e.target.checked)} />
                        <span className={styles.box} aria-hidden="true">
                          <Icon name="check" size={10} strokeWidth={3.2} />
                        </span>
                        <span className={styles.itemText}>{item.text}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className={cx(styles.card, styles.commentsCard)}>
              <TaskComments key={task.id} taskId={task.id} currentUserName={currentUserName} canModerate={canModerate} />
            </section>
          </div>

          {/* ---- Properties and actions ---- */}
          <aside className={styles.aside} aria-label="Task properties">
            <div className={styles.actions}>
              <Button type="button" variant={done ? "outline" : "primary"} icon={done ? "refresh" : "check"} onClick={() => onToggleDone(task)}>
                {done ? "Reopen task" : "Mark complete"}
              </Button>
              <Button type="button" icon="edit" onClick={() => onEdit(task)}>
                Edit task
              </Button>
            </div>

            <dl className={styles.props}>
              <Prop label="Status" icon="checkCircle">
                <span className={cx(styles.status, statusTone[task.status])}>{task.status}</span>
              </Prop>
              <Prop label="Priority" icon="alert">
                <span className={cx(styles.priorityValue, styles[`p${task.priority}`])}>
                  <span className={styles.dot} aria-hidden="true" />
                  {task.priority}
                </span>
              </Prop>
              <Prop label="Assignee" icon="user">
                {task.assigneeId ? <Person name={task.assignee} you={task.assigneeId === currentUserId} /> : <span className={styles.muted}>Unassigned</span>}
              </Prop>
              <Prop label="Assigned by" icon="userPlus">
                {task.assignedBy ? <Person name={task.assignedBy} you={task.assignedById === currentUserId} /> : <span className={styles.muted}>Not recorded</span>}
              </Prop>
              <Prop label="Due date" icon="calendar">
                <span className={cx(styles.value, late && styles.valueLate, today && styles.valueToday)}>
                  {task.dueDate ? longDate.format(new Date(`${task.dueDate}T00:00:00`)) : <span className={styles.muted}>No due date</span>}
                </span>
              </Prop>
              {task.relatedTo && (
                <Prop label="Related to" icon="link">
                  <span className={styles.value}>{task.relatedTo}</span>
                </Prop>
              )}
              <Prop label="Created" icon="clock">
                <span className={styles.value}>{task.createdAt ? shortDate.format(new Date(task.createdAt)) : "—"}</span>
              </Prop>
            </dl>
          </aside>
        </div>
      )}
    </Modal>
  );
}

/** Plain text with web links made clickable (opened in a new tab). */
function Linkified({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]'])/g);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <a key={i} href={part} target="_blank" rel="noopener noreferrer nofollow" className={styles.link}>
            {part}
          </a>
        ) : (
          part
        ),
      )}
    </>
  );
}

function Prop({ label, icon, children }: { label: string; icon: Parameters<typeof Icon>[0]["name"]; children: ReactNode }) {
  return (
    <div className={styles.prop}>
      <dt>
        <Icon name={icon} size={14} strokeWidth={2} />
        {label}
      </dt>
      <dd>{children}</dd>
    </div>
  );
}

function Person({ name, you }: { name: string; you: boolean }) {
  return (
    <span className={styles.person}>
      <Avatar name={name} tone={avatarToneFor(name)} size="xs" />
      <span className={styles.personName}>{name}</span>
      {you && <span className={styles.you}>You</span>}
    </span>
  );
}
