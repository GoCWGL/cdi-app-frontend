"use client";

import { useId, useMemo, useRef, useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { avatarToneFor } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import { MAX_CHECKLIST_ITEMS, TASK_DESCRIPTION_MAX, taskPriorities, taskStatuses, type Task, type TaskAssignee, type TaskInput, type TaskPriority, type TaskResult } from "../types";
import styles from "./TaskFormModal.module.scss";

type TaskFormModalProps = {
  open: boolean;
  onClose: () => void;
  assignees: TaskAssignee[];
  /** The signed-in admin, shown first and marked "You". */
  currentUserId: string;
  onSubmit: (input: TaskInput) => Promise<TaskResult>;
  onCreated?: (result: Extract<TaskResult, { ok: true }>) => void;
  /** The task being edited; omit for a new task. Mount with `key={task.id}` so the form starts from it. */
  task?: Task;
};

/** A checklist step while it's being written; `key` keeps React rows stable as steps come and go. */
type Step = { key: number; id?: string; text: string; done: boolean };

const empty = (): TaskInput => ({ title: "", relatedTo: "", description: "", assigneeId: "", due: "", priority: "Medium", status: "To do", checklist: [] });

const fromTask = (task?: Task): TaskInput =>
  task
    ? {
        title: task.title,
        relatedTo: task.relatedTo,
        description: task.description,
        assigneeId: task.assigneeId ?? "",
        due: task.dueDate,
        priority: task.priority,
        status: task.status,
        checklist: [],
      }
    : empty();

const stepsFrom = (task?: Task): Step[] => (task?.checklist ?? []).map((i, n) => ({ key: n, id: i.id, text: i.text, done: i.done }));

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
export function TaskFormModal({ open, onClose, assignees, currentUserId, onSubmit, onCreated, task }: TaskFormModalProps) {
  const id = useId();
  const editing = Boolean(task);
  const [form, setForm] = useState(() => fromTask(task));
  const [steps, setSteps] = useState<Step[]>(() => stepsFrom(task));
  const [draft, setDraft] = useState("");
  const nextKey = useRef(task?.checklist.length ?? 0);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const close = () => {
    setForm(fromTask(task));
    setSteps(stepsFrom(task));
    setDraft("");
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
  // Editing only notifies when the task moves to someone new.
  const reassigned = !editing || (task?.assigneeId ?? "") !== form.assigneeId;
  const notifies = chosen && chosen.id !== currentUserId && reassigned;
  const me = people.find((p) => p.id === currentUserId);
  // Who the task will say handed it over: you, unless an edit keeps the same assignee.
  const assigner =
    editing && !reassigned
      ? task?.assignedBy
        ? { name: task.assignedBy, you: task.assignedById === currentUserId }
        : null
      : { name: me?.name ?? "You", you: true };

  // ---- Checklist ----
  const filled = steps.filter((s) => s.text.trim());
  const doneCount = filled.filter((s) => s.done).length;
  const full = steps.length >= MAX_CHECKLIST_ITEMS;
  const stepId = (key: number) => `${id}-step-${key}`;
  const focusLater = (elementId: string) => requestAnimationFrame(() => document.getElementById(elementId)?.focus());

  const addStep = () => {
    const text = draft.trim();
    if (!text || full) return;
    setSteps((prev) => [...prev, { key: nextKey.current++, text, done: false }]);
    setDraft("");
    setError(null);
  };
  const editStep = (key: number, patch: Partial<Step>) => setSteps((prev) => prev.map((s) => (s.key === key ? { ...s, ...patch } : s)));
  const removeStep = (key: number, focus: "prev" | "draft" = "draft") => {
    const index = steps.findIndex((s) => s.key === key);
    const before = steps[index - 1];
    setSteps((prev) => prev.filter((s) => s.key !== key));
    focusLater(focus === "prev" && before ? stepId(before.key) : `${id}-step-new`);
  };
  const moveStep = (key: number, by: -1 | 1) =>
    setSteps((prev) => {
      const i = prev.findIndex((s) => s.key === key);
      const j = i + by;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  const onStepKey = (event: KeyboardEvent<HTMLInputElement>, step: Step, index: number) => {
    if (event.key === "Enter") {
      event.preventDefault();
      focusLater(steps[index + 1] ? stepId(steps[index + 1].key) : `${id}-step-new`);
    } else if (event.key === "Backspace" && !step.text) {
      event.preventDefault();
      removeStep(step.key, "prev");
    } else if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      moveStep(step.key, event.key === "ArrowUp" ? -1 : 1);
      focusLater(stepId(step.key));
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.title.trim()) {
      setError("Give the task a title.");
      document.getElementById(`${id}-title`)?.focus();
      return;
    }
    // A step typed but not yet added with Enter still counts.
    const checklist = [...steps, ...(draft.trim() && !full ? [{ key: -1, text: draft, done: false }] : [])]
      .map((s) => ({ ...(s.id ? { id: s.id } : {}), text: s.text.trim(), done: s.done }))
      .filter((s) => s.text);
    startTransition(async () => {
      const res = await onSubmit({ ...form, checklist });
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
      title={editing ? "Edit task" : "New task"}
      description={
        editing ? "Update the details, steps or assignee. Changing who it’s assigned to notifies them." : "Plan a follow-up, prep or admin job and hand it to the right person on the team."
      }
      icon={<IconTile icon={editing ? "edit" : "checkSquare"} tone="primary" size="lg" variant="solid" />}
      footer={
        <div className={styles.footer}>
          <p className={cx(styles.notice, notifies && styles.noticeOn)} aria-live="polite">
            <Icon name="bell" size={14} strokeWidth={2} />
            {notifies ? (
              <span>
                <strong>{chosen.name.split(" ")[0]}</strong> will get a notification
              </span>
            ) : editing && chosen && !reassigned ? (
              <span>Assignee unchanged, so no one is notified</span>
            ) : chosen ? (
              <span>Assigned to you</span>
            ) : (
              <span>Unassigned tasks show for the whole team</span>
            )}
          </p>
          <Button type="button" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" form={`${id}-form`} variant="primary" icon={pending ? undefined : editing ? "check" : "plus"} disabled={pending}>
            {pending ? (editing ? "Saving…" : "Creating…") : editing ? "Save changes" : "Create task"}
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
            autoFocus={!editing}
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

        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <label htmlFor={`${id}-description`} className={styles.label}>
              Description
            </label>
            {form.description.length > TASK_DESCRIPTION_MAX - 500 && (
              <span className={styles.counter}>
                {form.description.length}/{TASK_DESCRIPTION_MAX}
              </span>
            )}
          </div>
          <textarea
            id={`${id}-description`}
            className={styles.description}
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="What needs doing, why it matters, links, logins or anything the assignee should know."
            maxLength={TASK_DESCRIPTION_MAX}
            rows={4}
          />
        </section>

        <section className={styles.section} aria-labelledby={`${id}-checklist-label`}>
          <div className={styles.sectionHead}>
            <span className={styles.labelRow}>
              <h3 id={`${id}-checklist-label`} className={styles.label}>
                Checklist
              </h3>
              <span className={styles.optional}>Optional</span>
            </span>
            {filled.length > 0 && (
              <span className={styles.progress} aria-live="polite">
                <span className={styles.progressTrack} aria-hidden="true">
                  <span className={styles.progressFill} style={{ width: `${(doneCount / filled.length) * 100}%` }} />
                </span>
                <span className={styles.progressText}>
                  {doneCount}/{filled.length} done
                </span>
              </span>
            )}
          </div>
          <div className={styles.checklist}>
            {steps.length > 0 && (
              <ol className={styles.steps}>
                {steps.map((step, index) => (
                  <li key={step.key} className={cx(styles.step, step.done && styles.stepDone)}>
                    <span className={styles.stepGrip} aria-hidden="true">
                      {index + 1}
                    </span>
                    <label className={styles.stepCheck}>
                      <input
                        type="checkbox"
                        checked={step.done}
                        onChange={(e) => editStep(step.key, { done: e.target.checked })}
                        aria-label={`Mark step ${index + 1} ${step.done ? "not done" : "done"}`}
                      />
                      <span className={styles.stepBox} aria-hidden="true">
                        <Icon name="check" size={10} strokeWidth={3.2} />
                      </span>
                    </label>
                    <input
                      id={stepId(step.key)}
                      className={styles.stepInput}
                      value={step.text}
                      onChange={(e) => editStep(step.key, { text: e.target.value })}
                      onKeyDown={(e) => onStepKey(e, step, index)}
                      aria-label={`Step ${index + 1}`}
                      maxLength={200}
                      autoComplete="off"
                    />
                    <span className={styles.stepActions}>
                      <button type="button" className={styles.stepBtn} onClick={() => moveStep(step.key, -1)} disabled={index === 0} aria-label={`Move step ${index + 1} up`}>
                        <Icon name="chevronDown" size={14} strokeWidth={2.2} className={styles.flip} />
                      </button>
                      <button type="button" className={styles.stepBtn} onClick={() => moveStep(step.key, 1)} disabled={index === steps.length - 1} aria-label={`Move step ${index + 1} down`}>
                        <Icon name="chevronDown" size={14} strokeWidth={2.2} />
                      </button>
                      <button type="button" className={cx(styles.stepBtn, styles.stepRemove)} onClick={() => removeStep(step.key)} aria-label={`Remove step ${index + 1}`}>
                        <Icon name="trash" size={14} strokeWidth={2} />
                      </button>
                    </span>
                  </li>
                ))}
              </ol>
            )}
            <div className={cx(styles.addStep, full && styles.addStepFull)}>
              <span className={styles.addIcon} aria-hidden="true">
                <Icon name="plus" size={14} strokeWidth={2.4} />
              </span>
              <input
                id={`${id}-step-new`}
                className={styles.addInput}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addStep();
                  } else if (e.key === "Backspace" && !draft && steps.length) {
                    e.preventDefault();
                    focusLater(stepId(steps[steps.length - 1].key));
                  }
                }}
                placeholder={full ? `Checklists hold up to ${MAX_CHECKLIST_ITEMS} steps` : steps.length ? "Add another subtask" : "Add subtasks if this takes several steps"}
                aria-label="New checklist step"
                maxLength={200}
                disabled={full}
                autoComplete="off"
              />
              {draft.trim() ? (
                <button type="button" className={styles.addBtn} onClick={addStep}>
                  Add
                </button>
              ) : (
                !full && <kbd className={styles.kbd}>Enter</kbd>
              )}
            </div>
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
          <div className={styles.handoff} aria-live="polite">
            <span className={styles.handoffParty}>
              <span className={styles.handoffRole}>Assigned by</span>
              <span className={styles.handoffWho}>
                {assigner ? <Avatar name={assigner.name} tone={avatarToneFor(assigner.name)} size="xs" /> : null}
                <span className={cx(styles.handoffName, !assigner && styles.handoffMuted)}>{assigner ? assigner.name : "Not recorded"}</span>
                {assigner?.you && <span className={styles.youTag}>You</span>}
              </span>
            </span>
            <span className={styles.handoffArrow} aria-hidden="true">
              <Icon name="arrowRight" size={14} strokeWidth={2.2} />
            </span>
            <span className={styles.handoffParty}>
              <span className={styles.handoffRole}>Assigned to</span>
              <span className={styles.handoffWho}>
                {chosen ? (
                  <Avatar name={chosen.name} tone={avatarToneFor(chosen.name)} size="xs" />
                ) : (
                  <span className={cx(styles.nobody, styles.nobodySm)} aria-hidden="true">
                    <Icon name="user" size={11} strokeWidth={2} />
                  </span>
                )}
                <span className={cx(styles.handoffName, !chosen && styles.handoffMuted)}>{chosen ? chosen.name : "Unassigned"}</span>
                {chosen?.id === currentUserId && <span className={styles.youTag}>You</span>}
              </span>
            </span>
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
              .filter((s) => editing || s !== "Done")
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
