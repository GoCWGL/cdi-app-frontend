"use client";

import { Fragment, useEffect, useOptimistic, useState, useTransition } from "react";
import { Toolbar, toolbarSearchClass } from "@/components/layout/Toolbar";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { SearchField } from "@/components/ui/SearchField";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Table } from "@/components/ui/Table";
import { avatarToneFor } from "@/components/ui/tone";
import { UnderlineTabs } from "@/components/ui/UnderlineTabs";
import { cx } from "@/utils/cx";
import { setChecklistItem, setTaskStatus, updateTask } from "../actions/tasks";
import { taskPriorities, taskStatuses, type Task, type TaskAssignee, type TaskStatus } from "../types";
import { CompleteTaskDialog } from "./CompleteTaskDialog";
import { TaskDetailModal } from "./TaskDetailModal";
import { TaskFormModal } from "./TaskFormModal";
import styles from "./TaskBoard.module.scss";
import toastStyles from "./NewTaskButton.module.scss";

type View = "all" | "mine" | "today" | "overdue" | "done";
type Layout = "list" | "board";

const UNASSIGNED = "__none__";

const statusClass: Record<TaskStatus, string> = {
  "To do": styles.sTodo,
  "In progress": styles.sProgress,
  Waiting: styles.sWaiting,
  Done: styles.sDone,
};

const matches: Record<View, (t: Task) => boolean> = {
  all: (t) => t.status !== "Done",
  mine: (t) => t.mine && t.status !== "Done",
  today: (t) => t.dueState === "today" && t.status !== "Done",
  overdue: (t) => t.dueState === "overdue" && t.status !== "Done",
  done: (t) => t.status === "Done",
};

type Change = { id: string; status: TaskStatus } | { id: string; itemId: string; done: boolean };

type TaskBoardProps = {
  tasks: Task[];
  assignees: TaskAssignee[];
  currentUserId: string;
  currentUserName: string;
  /** Super Admins can remove anyone's task comment. */
  canModerate: boolean;
};

/** View tabs, filters, a list/board toggle and the tasks; ticking a task saves it. */
export function TaskBoard({ tasks: initial, assignees, currentUserId, currentUserName, canModerate }: TaskBoardProps) {
  const [tasks, applyChange] = useOptimistic(initial, (state, change: Change) =>
    state.map((t) =>
      t.id !== change.id
        ? t
        : "status" in change
          ? { ...t, status: change.status }
          : { ...t, checklist: t.checklist.map((i) => (i.id === change.itemId ? { ...i, done: change.done } : i)) },
    ),
  );
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const toggleOpen = (taskId: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
  const [, startTransition] = useTransition();
  const [view, setView] = useState<View>("all");
  const [layout, setLayout] = useState<Layout>("list");
  const [query, setQuery] = useState("");
  const [who, setWho] = useState("");
  const [priority, setPriority] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [viewingId, setViewingId] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ task: Task; fromDetail: boolean } | null>(null);
  const [confirming, setConfirming] = useState<Task | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [toast]);

  const setStatus = (task: Task, status: TaskStatus) => {
    setError(null);
    startTransition(async () => {
      applyChange({ id: task.id, status });
      const res = await setTaskStatus(task.id, status);
      if (!res.ok) setError(res.error);
      else if (status === "Done") setToast(`“${task.title}” marked complete.`);
    });
  };

  // Completing asks first, so a stray click doesn't close a task out; reopening doesn't need to.
  const toggle = (task: Task) => (task.status === "Done" ? setStatus(task, "To do") : setConfirming(task));

  const startEdit = (task: Task, fromDetail = false) => {
    setViewingId(null);
    setEditing({ task, fromDetail });
  };
  const endEdit = () => {
    if (editing?.fromDetail) setViewingId(editing.task.id);
    setEditing(null);
  };
  const viewing = viewingId ? (tasks.find((t) => t.id === viewingId) ?? null) : null;

  const tick = (task: Task, itemId: string, done: boolean) => {
    setError(null);
    startTransition(async () => {
      applyChange({ id: task.id, itemId, done });
      const res = await setChecklistItem(task.id, itemId, done);
      if (!res.ok) setError(res.error);
    });
  };

  const q = query.trim().toLowerCase();
  const filtered = tasks.filter(
    (t) =>
      (!q || `${t.title} ${t.relatedTo} ${t.description} ${t.assignee} ${t.assignedBy} ${t.checklist.map((i) => i.text).join(" ")}`.toLowerCase().includes(q)) &&
      (!who || (who === UNASSIGNED ? !t.assigneeId : t.assigneeId === who)) &&
      (!priority || t.priority === priority),
  );
  const count = (v: View) => filtered.filter(matches[v]).length;
  const shown = layout === "board" ? filtered : filtered.filter(matches[view]);
  const filtering = Boolean(q || who || priority);

  const people = [...assignees].sort((a, b) => Number(b.id === currentUserId) - Number(a.id === currentUserId) || a.name.localeCompare(b.name));

  return (
    <>
      {layout === "list" && (
        <UnderlineTabs
          ariaLabel="Task views"
          className="u-rise u-delay-2"
          value={view}
          onChange={setView}
          tabs={[
            { value: "all", label: "Open", count: count("all") },
            { value: "mine", label: "My tasks", count: count("mine") },
            { value: "today", label: "Due today", count: count("today") },
            { value: "overdue", label: "Overdue", count: count("overdue"), countStyle: "primary" },
            { value: "done", label: "Completed", count: count("done") },
          ]}
        />
      )}

      <Toolbar
        className="u-rise u-delay-2"
        end={
          <SegmentedControl
            ariaLabel="Layout"
            size="sm"
            value={layout}
            onChange={setLayout}
            options={[
              { value: "list", label: "List" },
              { value: "board", label: "Board" },
            ]}
          />
        }
      >
        <SearchField id="task-search" label="Search tasks" placeholder="Search tasks, clients or people" value={query} onChange={(e) => setQuery(e.target.value)} className={toolbarSearchClass} />
        <label className={cx(styles.filter, who && styles.filterOn)}>
          <Icon name="user" size={14} strokeWidth={2} />
          <span className="sr-only">Assignee</span>
          <select value={who} onChange={(e) => setWho(e.target.value)}>
            <option value="">Anyone</option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id === currentUserId ? `${p.name} (you)` : p.name}
              </option>
            ))}
            <option value={UNASSIGNED}>Unassigned</option>
          </select>
          <Icon name="chevronDown" size={14} strokeWidth={2} />
        </label>
        <label className={cx(styles.filter, priority && styles.filterOn)}>
          <Icon name="alert" size={14} strokeWidth={2} />
          <span className="sr-only">Priority</span>
          <select value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="">Any priority</option>
            {taskPriorities.map((p) => (
              <option key={p} value={p}>
                {p} priority
              </option>
            ))}
          </select>
          <Icon name="chevronDown" size={14} strokeWidth={2} />
        </label>
        {filtering && (
          <button
            type="button"
            className={styles.reset}
            onClick={() => {
              setQuery("");
              setWho("");
              setPriority("");
            }}
          >
            Clear filters
          </button>
        )}
      </Toolbar>

      {error && (
        <p className={styles.error} role="alert">
          <Icon name="alert" size={14} strokeWidth={2} /> {error}
        </p>
      )}

      {layout === "list" ? (
        <Card padding="none" className={cx(styles.listCard, "u-rise u-delay-3")}>
          {shown.length === 0 ? (
            <Empty view={view} filtering={filtering} />
          ) : (
            <Table minWidth={920} density="compact">
              <thead>
                <tr>
                  <th className={styles.checkCol}>
                    <span className="sr-only">Done</span>
                  </th>
                  <th>Task</th>
                  <th>Assignee</th>
                  <th>Assigned by</th>
                  <th>Due</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th className={styles.actionsCol}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map((t) => {
                  const done = t.status === "Done";
                  const expanded = open.has(t.id) && t.checklist.length > 0;
                  return (
                    <Fragment key={t.id}>
                    <tr className={cx(styles.row, done && styles.rowDone, expanded && styles.rowOpen)}>
                      <td>
                        <Check task={t} onToggle={toggle} />
                      </td>
                      <td>
                        <span className={styles.stack}>
                          <button type="button" className={cx(styles.title, styles.titleBtn)} onClick={() => setViewingId(t.id)}>
                            {t.title}
                          </button>
                          {(t.relatedTo || t.checklist.length > 0) && (
                            <span className={styles.meta}>
                              {t.checklist.length > 0 && <ChecklistChip task={t} expanded={expanded} onToggle={() => toggleOpen(t.id)} />}
                              {t.relatedTo && (
                                <span className={styles.related}>
                                  <Icon name="link" size={11} strokeWidth={2.2} />
                                  {t.relatedTo}
                                </span>
                              )}
                            </span>
                          )}
                        </span>
                      </td>
                      <td>
                        <Assignee task={t} currentUserId={currentUserId} />
                      </td>
                      <td>
                        <AssignedBy task={t} currentUserId={currentUserId} />
                      </td>
                      <td>
                        <Due task={t} />
                      </td>
                      <td>
                        <span className={cx(styles.priority, styles[`p${t.priority}`])}>
                          <span className={styles.priorityDot} aria-hidden="true" />
                          {t.priority}
                        </span>
                      </td>
                      <td>
                        <span className={cx(styles.status, statusClass[t.status])}>{t.status}</span>
                      </td>
                      <td>
                        <span className={styles.rowActions}>
                          <button type="button" className={styles.rowBtn} onClick={() => setViewingId(t.id)} aria-label={`View “${t.title}”`} title="View">
                            <Icon name="eye" size={15} strokeWidth={2} />
                          </button>
                          <button type="button" className={styles.rowBtn} onClick={() => startEdit(t)} aria-label={`Edit “${t.title}”`} title="Edit">
                            <Icon name="edit" size={15} strokeWidth={2} />
                          </button>
                        </span>
                      </td>
                    </tr>
                    {expanded && (
                      <tr className={styles.detailRow}>
                        <td />
                        <td colSpan={7}>
                          <ChecklistPanel task={t} onTick={tick} />
                        </td>
                      </tr>
                    )}
                    </Fragment>
                  );
                })}
              </tbody>
            </Table>
          )}
        </Card>
      ) : (
        <div className={styles.board}>
          {taskStatuses.map((col, c) => {
            const items = shown.filter((t) => t.status === col);
            return (
              <section key={col} className={cx(styles.column, statusClass[col], "u-rise")} style={{ animationDelay: `${200 + c * 70}ms` }} aria-label={col}>
                <header className={styles.columnHead}>
                  <span className={styles.columnDot} aria-hidden="true" />
                  <span className={styles.columnTitle}>{col}</span>
                  <span className={styles.columnCount}>{items.length}</span>
                </header>
                {items.map((t) => (
                  <article key={t.id} className={cx(styles.card, styles[`p${t.priority}`], t.status === "Done" && styles.cardDone, "u-lift")}>
                    <div className={styles.cardTop}>
                      <Check task={t} onToggle={toggle} />
                      <button type="button" className={cx(styles.cardTitle, styles.titleBtn)} onClick={() => setViewingId(t.id)}>
                        {t.title}
                      </button>
                      <button type="button" className={cx(styles.rowBtn, styles.cardEdit)} onClick={() => startEdit(t)} aria-label={`Edit “${t.title}”`} title="Edit">
                        <Icon name="edit" size={14} strokeWidth={2} />
                      </button>
                    </div>
                    {t.relatedTo && (
                      <span className={styles.related}>
                        <Icon name="link" size={11} strokeWidth={2.2} />
                        {t.relatedTo}
                      </span>
                    )}
                    {t.assignedBy && (
                      <span className={styles.cardBy}>
                        Assigned by <strong>{t.assignedById === currentUserId ? "you" : t.assignedBy}</strong>
                      </span>
                    )}
                    {t.checklist.length > 0 && (
                      <div className={styles.cardChecklist}>
                        <ChecklistChip task={t} expanded={open.has(t.id)} onToggle={() => toggleOpen(t.id)} wide />
                        {open.has(t.id) && <ChecklistPanel task={t} onTick={tick} compact />}
                      </div>
                    )}
                    <div className={styles.cardFoot}>
                      <span className={cx(styles.priority, styles[`p${t.priority}`])}>
                        <span className={styles.priorityDot} aria-hidden="true" />
                        {t.priority}
                      </span>
                      <Due task={t} />
                      <span className={styles.cardAvatar} title={t.assigneeId ? t.assignee : "Unassigned"}>
                        {t.assigneeId ? (
                          <Avatar name={t.assignee} tone={avatarToneFor(t.assignee)} size="xs" />
                        ) : (
                          <span className={styles.nobody} aria-hidden="true">
                            <Icon name="user" size={11} strokeWidth={2} />
                          </span>
                        )}
                        <span className="sr-only">{t.assigneeId ? t.assignee : "Unassigned"}</span>
                      </span>
                    </div>
                  </article>
                ))}
                {items.length === 0 && <span className={styles.columnEmpty}>Nothing {col === "Done" ? "completed" : "here"} yet</span>}
              </section>
            );
          })}
        </div>
      )}

      <TaskDetailModal
        task={viewing}
        currentUserId={currentUserId}
        currentUserName={currentUserName}
        canModerate={canModerate}
        onClose={() => setViewingId(null)}
        onEdit={(t) => startEdit(t, true)}
        onToggleDone={toggle}
        onTick={tick}
      />
      {editing && (
        <TaskFormModal
          key={editing.task.id}
          open
          task={editing.task}
          assignees={assignees}
          currentUserId={currentUserId}
          onClose={endEdit}
          onSubmit={(input) => updateTask(editing.task.id, input)}
          onCreated={(res) => setToast(`“${res.title}” saved.`)}
        />
      )}
      <CompleteTaskDialog
        task={confirming}
        onCancel={() => setConfirming(null)}
        onConfirm={(t) => {
          setConfirming(null);
          setStatus(t, "Done");
        }}
      />
      <div className={toastStyles.region} role="status" aria-live="polite">
        {toast && (
          <div className={toastStyles.toast}>
            <span className={toastStyles.toastIcon}>
              <Icon name="check" size={14} strokeWidth={2.6} />
            </span>
            <span className={toastStyles.toastText}>{toast}</span>
            <button type="button" className={toastStyles.toastClose} onClick={() => setToast(null)} aria-label="Dismiss">
              <Icon name="close" size={14} strokeWidth={2} />
            </button>
          </div>
        )}
      </div>
    </>
  );
}

function Check({ task, onToggle }: { task: Task; onToggle: (t: Task) => void }) {
  const done = task.status === "Done";
  return (
    <label className={styles.check}>
      <input type="checkbox" checked={done} onChange={() => onToggle(task)} aria-label={`Mark “${task.title}” ${done ? "not done" : "done"}`} />
      <span className={styles.checkBox} aria-hidden="true">
        <Icon name="check" size={11} strokeWidth={3} />
      </span>
    </label>
  );
}

function Assignee({ task, currentUserId }: { task: Task; currentUserId: string }) {
  if (!task.assigneeId) {
    return (
      <span className={cx(styles.assignee, styles.unassigned)}>
        <span className={styles.nobody} aria-hidden="true">
          <Icon name="user" size={12} strokeWidth={2} />
        </span>
        Unassigned
      </span>
    );
  }
  return (
    <span className={styles.assignee}>
      <Avatar name={task.assignee} tone={avatarToneFor(task.assignee)} size="sm" />
      <span>{task.assignee}</span>
      {task.assigneeId === currentUserId && <span className={styles.you}>You</span>}
    </span>
  );
}

function AssignedBy({ task, currentUserId }: { task: Task; currentUserId: string }) {
  if (!task.assignedBy) return <span className={styles.byNone}>—</span>;
  const self = task.assignedById === currentUserId;
  return (
    <span className={styles.by}>
      <Avatar name={task.assignedBy} tone={avatarToneFor(task.assignedBy)} size="xs" />
      <span>{task.assignedBy}</span>
      {self && <span className={styles.you}>You</span>}
    </span>
  );
}

function ChecklistChip({ task, expanded, onToggle, wide }: { task: Task; expanded: boolean; onToggle: () => void; wide?: boolean }) {
  const total = task.checklist.length;
  const done = task.checklist.filter((i) => i.done).length;
  const complete = done === total;
  return (
    <button
      type="button"
      className={cx(styles.chip, complete && styles.chipComplete, expanded && styles.chipOpen, wide && styles.chipWide)}
      onClick={onToggle}
      aria-expanded={expanded}
      aria-label={`Checklist, ${done} of ${total} done. ${expanded ? "Hide" : "Show"} steps`}
    >
      <Icon name="list" size={12} strokeWidth={2.2} />
      <span className={styles.chipBar} aria-hidden="true">
        <span style={{ width: `${(done / total) * 100}%` }} />
      </span>
      <span className={styles.chipCount}>
        {done}/{total}
      </span>
      <Icon name="chevronDown" size={12} strokeWidth={2.2} className={styles.chipChevron} />
    </button>
  );
}

function ChecklistPanel({ task, onTick, compact }: { task: Task; onTick: (t: Task, itemId: string, done: boolean) => void; compact?: boolean }) {
  return (
    <ul className={cx(styles.checklist, compact && styles.checklistCompact)} aria-label={`Checklist for “${task.title}”`}>
      {task.checklist.map((item) => (
        <li key={item.id} className={cx(styles.checkItem, item.done && styles.checkItemDone)}>
          <label className={styles.checkItemLabel}>
            <span className={cx(styles.check, styles.checkSm)}>
              <input type="checkbox" checked={item.done} onChange={(e) => onTick(task, item.id, e.target.checked)} />
              <span className={styles.checkBox} aria-hidden="true">
                <Icon name="check" size={9} strokeWidth={3.2} />
              </span>
            </span>
            <span className={styles.checkItemText}>{item.text}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}

function Due({ task }: { task: Task }) {
  const open = task.status !== "Done";
  const tone = !open ? styles.dueDone : task.dueState === "overdue" ? styles.dueLate : task.dueState === "today" ? styles.dueToday : task.dueState === "none" ? styles.dueNone : "";
  return (
    <span className={cx(styles.due, tone)}>
      <Icon name={task.dueState === "overdue" && open ? "alert" : "calendar"} size={12} strokeWidth={2.2} />
      {task.dueState === "overdue" && open ? `Overdue · ${task.due}` : task.due}
    </span>
  );
}

function Empty({ view, filtering }: { view: View; filtering: boolean }) {
  const copy = filtering
    ? { title: "No matching tasks", text: "Try another search or clear the filters." }
    : view === "done"
      ? { title: "Nothing completed yet", text: "Tick a task when it’s done and it moves here." }
      : view === "overdue"
        ? { title: "Nothing overdue", text: "Every open task is on schedule. Nice work." }
        : { title: "You’re all caught up", text: "Create a task with New task and assign it to a teammate." };
  return (
    <div className={styles.empty} role="status">
      <span className={styles.emptyIcon} aria-hidden="true">
        <Icon name="checkCircle" size={22} strokeWidth={2} />
      </span>
      <span className={styles.emptyTitle}>{copy.title}</span>
      <span className={styles.emptyText}>{copy.text}</span>
    </div>
  );
}
