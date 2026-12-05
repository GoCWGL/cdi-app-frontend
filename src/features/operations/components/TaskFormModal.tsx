"use client";

import { useId, useMemo, useState, useTransition, type FormEvent } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { avatarToneFor } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import { taskPriorities, taskStatuses, type TaskAssignee, type TaskInput, type TaskPriority, type TaskResult } from "../types";
import styles from "./TaskFormModal.module.scss";

type TaskFormModalProps = {
  open: boolean;
  onClose: () => void;
  assignees: TaskAssignee[];
  /** The signed-in admin, shown first and marked "You". */
  currentUserId: string;
  onSubmit: (input: TaskInput) => Promise<TaskResult>;
  onCreated?: (result: Extract<TaskResult, { ok: true }>) => void;
};

const empty = (): TaskInput => ({ title: "", relatedTo: "", assigneeId: "", due: "", priority: "Medium", status: "To do" });

const priorityHint: Record<TaskPriority, string> = { High: "Urgent", Medium: "Normal", Low: "Whenever" };

/** Local calendar date `days` from today as YYYY-MM-DD. */
function isoInDays(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const quickDates = [
  { label: "Today", days: 0 },
  { label: "Tomorrow", days: 1 },
  { label: "Next week", days: 7 },
];

/** Popup form for a new task: what, for whom, when and how urgent. The assignee is notified. */
export function TaskFormModal({ open, onClose, assignees, currentUserId, onSubmit, onCreated }: TaskFormModalProps) {
  const id = useId();
  const [form, setForm] = useState(empty);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const close = () => {
    setForm(empty());
    setQuery("");
    setError(null);
    onClose();
  };

  const set = <K extends keyof TaskInput>(field: K, value: TaskInput[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  // You first, then everyone else alphabetically.
  const people = useMemo(
    () => [...assignees].sort((a, b) => Number(b.id === currentUserId) - Number(a.id === currentUserId) || a.name.localeCompare(b.name)),
    [assignees, currentUserId],
  );
  const q = query.trim().toLowerCase();
  const shown = people.filter((p) => !q || p.name.toLowerCase().includes(q));
  const chosen = people.find((p) => p.id === form.assigneeId);
  const notifies = chosen && chosen.id !== currentUserId;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.title.trim()) {
      setError("Give the task a title.");
      document.getElementById(`${id}-title`)?.focus();
      return;
    }
    startTransition(async () => {
      const res = await onSubmit(form);
      if (!res.ok) return setError(res.error);
      onCreated?.(res);
      close();
    });
  };

  return (
    <Modal
      open={open}
      onClose={close}
      size="lg"
      title="New task"
      description="Plan a follow-up, prep or admin job and hand it to the right person on the team."
      icon={<IconTile icon="checkSquare" tone="primary" size="lg" variant="solid" />}
      footer={
        <div className={styles.footer}>
          <p className={cx(styles.notice, notifies && styles.noticeOn)} aria-live="polite">
            <Icon name="bell" size={14} strokeWidth={2} />
            {notifies ? (
              <span>
                <strong>{chosen.name.split(" ")[0]}</strong> will get a notification
              </span>
            ) : chosen ? (
              <span>Assigned to you</span>
            ) : (
              <span>Unassigned tasks show for the whole team</span>
            )}
          </p>
          <Button type="button" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" form={`${id}-form`} variant="primary" icon={pending ? undefined : "plus"} disabled={pending}>
            {pending ? "Creating…" : "Create task"}
          </Button>
        </div>
      }
    >
      <form id={`${id}-form`} className={styles.form} onSubmit={submit} noValidate>
        <section className={styles.section}>
          <label htmlFor={`${id}-title`} className="sr-only">
            Task title
          </label>
          <input
            id={`${id}-title`}
            className={styles.titleInput}
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            placeholder="What needs to get done?"
            autoComplete="off"
            maxLength={200}
            autoFocus
            aria-required="true"
            aria-invalid={error === "Give the task a title." || undefined}
          />
          <div className={styles.inline}>
            <Icon name="link" size={15} strokeWidth={2} className={styles.inlineIcon} />
            <label htmlFor={`${id}-related`} className="sr-only">
              Related to
            </label>
            <input
              id={`${id}-related`}
              className={styles.relatedInput}
              value={form.relatedTo}
              onChange={(e) => set("relatedTo", e.target.value)}
              placeholder="Related to a client, deal or campaign (optional)"
              autoComplete="off"
              maxLength={120}
            />
          </div>
        </section>

        <fieldset className={styles.section}>
          <div className={styles.sectionHead}>
            <legend className={styles.label}>Assign to</legend>
            {people.length > 6 && (
              <span className={styles.search}>
                <Icon name="search" size={14} strokeWidth={2} />
                <input
                  type="search"
                  aria-label="Search team members"
                  placeholder="Search team"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className={styles.searchInput}
                />
              </span>
            )}
          </div>
          <div className={styles.people} role="radiogroup" aria-label="Assignee">
            <PersonOption id={id} value="" name="Unassigned" sub="Anyone can pick it up" checked={!form.assigneeId} onPick={() => set("assigneeId", "")} />
            {shown.map((p) => (
              <PersonOption
                key={p.id}
                id={id}
                value={p.id}
                name={p.name}
                sub={p.id === currentUserId ? "You" : "Team member"}
                checked={form.assigneeId === p.id}
                onPick={() => set("assigneeId", p.id)}
              />
            ))}
            {shown.length === 0 && <span className={styles.noMatch}>No team member matches “{query}”.</span>}
          </div>
        </fieldset>

        <div className={styles.split}>
          <fieldset className={styles.section}>
            <legend className={styles.label}>Due date</legend>
            <div className={styles.dateRow}>
              <input
                type="date"
                aria-label="Due date"
                className={styles.date}
                value={form.due}
                onChange={(e) => set("due", e.target.value)}
              />
              {form.due && (
                <button type="button" className={styles.clear} onClick={() => set("due", "")} aria-label="Clear due date">
                  <Icon name="close" size={14} strokeWidth={2} />
                </button>
              )}
            </div>
            <div className={styles.chips}>
              {quickDates.map((d) => {
                const value = isoInDays(d.days);
                return (
                  <button
                    key={d.label}
                    type="button"
                    className={cx(styles.chip, form.due === value && styles.chipOn)}
                    aria-pressed={form.due === value}
                    onClick={() => set("due", form.due === value ? "" : value)}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className={styles.section}>
            <legend className={styles.label}>Priority</legend>
            <div className={styles.priorities} role="radiogroup" aria-label="Priority">
              {taskPriorities.map((p) => (
                <label key={p} className={cx(styles.priority, styles[`p${p}`], form.priority === p && styles.priorityOn)}>
                  <input type="radio" name={`${id}-priority`} value={p} checked={form.priority === p} onChange={() => set("priority", p)} className="sr-only" />
                  <span className={styles.priorityDot} aria-hidden="true" />
                  <span className={styles.priorityText}>
                    <span>{p}</span>
                    <span className={styles.priorityHint}>{priorityHint[p]}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <fieldset className={styles.section}>
          <legend className={styles.label}>Status</legend>
          <div className={styles.statuses}>
            {taskStatuses
              .filter((s) => s !== "Done")
              .map((s) => (
                <label key={s} className={cx(styles.status, form.status === s && styles.statusOn)}>
                  <input type="radio" name={`${id}-status`} value={s} checked={form.status === s} onChange={() => set("status", s)} className="sr-only" />
                  {s}
                </label>
              ))}
          </div>
        </fieldset>

        {error && (
          <p className={styles.error} role="alert">
            <Icon name="alert" size={14} strokeWidth={2} /> {error}
          </p>
        )}
      </form>
    </Modal>
  );
}

function PersonOption({ id, value, name, sub, checked, onPick }: { id: string; value: string; name: string; sub: string; checked: boolean; onPick: () => void }) {
  return (
    <label className={cx(styles.person, checked && styles.personOn)}>
      <input type="radio" name={`${id}-assignee`} value={value} checked={checked} onChange={onPick} className="sr-only" />
      {value ? (
        <Avatar name={name} tone={avatarToneFor(name)} size="sm" />
      ) : (
        <span className={styles.nobody} aria-hidden="true">
          <Icon name="user" size={14} strokeWidth={2} />
        </span>
      )}
      <span className={styles.personText}>
        <span className={styles.personName}>{name}</span>
        <span className={styles.personSub}>{sub}</span>
      </span>
      <span className={styles.tick} aria-hidden="true">
        <Icon name="check" size={12} strokeWidth={3} />
      </span>
    </label>
  );
}
