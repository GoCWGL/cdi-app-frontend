"use client";

import { useState } from "react";
import { Toolbar, toolbarSearchClass } from "@/components/layout/Toolbar";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterButton } from "@/components/ui/FilterButton";
import { Icon } from "@/components/ui/Icon";
import { SearchField } from "@/components/ui/SearchField";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Table } from "@/components/ui/Table";
import type { Tone } from "@/components/ui/tone";
import { UnderlineTabs } from "@/components/ui/UnderlineTabs";
import { cx } from "@/utils/cx";
import type { Task, TaskPriority, TaskStatus } from "../types";
import styles from "./TaskBoard.module.scss";

type View = "all" | "mine" | "today" | "overdue" | "done";
type Layout = "list" | "board";

const priorityTone: Record<TaskPriority, Tone> = { High: "danger", Medium: "warning", Low: "neutral" };
const statusTone: Record<TaskStatus, Tone> = { "To do": "neutral", "In progress": "info", Waiting: "violet", Done: "success" };
const columns: TaskStatus[] = ["To do", "In progress", "Waiting", "Done"];
const assigneeTone: Record<string, Tone> = { "Alex Morgan": "indigo", "Jamie Lee": "pink", "Riley Park": "green" };

const matches: Record<View, (t: Task) => boolean> = {
  all: (t) => t.status !== "Done",
  mine: (t) => t.mine && t.status !== "Done",
  today: (t) => t.dueState === "today" && t.status !== "Done",
  overdue: (t) => t.dueState === "overdue" && t.status !== "Done",
  done: (t) => t.status === "Done",
};

/** View tabs, list/board toggle and the task rows; completing a task is local state for now. */
export function TaskBoard({ tasks: initial }: { tasks: Task[] }) {
  const [tasks, setTasks] = useState(initial);
  const [view, setView] = useState<View>("all");
  const [layout, setLayout] = useState<Layout>("list");
  const [query, setQuery] = useState("");

  const toggle = (id: string) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: t.status === "Done" ? "To do" : "Done" } : t)));

  const q = query.trim().toLowerCase();
  const searched = tasks.filter((t) => !q || `${t.title} ${t.relatedTo}`.toLowerCase().includes(q));
  const count = (v: View) => searched.filter(matches[v]).length;
  const shown = layout === "board" ? searched : searched.filter(matches[view]);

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
        <SearchField id="task-search" label="Search tasks" placeholder="Search tasks" value={query} onChange={(e) => setQuery(e.target.value)} className={toolbarSearchClass} />
        <FilterButton label="Assignee" />
        <FilterButton label="Priority" />
      </Toolbar>

      {layout === "list" ? (
        <Card padding="xs" className="u-rise u-delay-3">
          {shown.length === 0 ? (
            <EmptyState title="Nothing here" description="No tasks match this view. Nice work." />
          ) : (
            <Table minWidth={760} density="compact">
              <thead>
                <tr>
                  <th className={styles.checkCol}>
                    <span className="sr-only">Done</span>
                  </th>
                  <th>Task</th>
                  <th>Assignee</th>
                  <th>Due</th>
                  <th>Priority</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((t) => {
                  const done = t.status === "Done";
                  return (
                    <tr key={t.id} className={cx(styles.row, done && styles.rowDone)}>
                      <td>
                        <input type="checkbox" className={styles.checkbox} checked={done} onChange={() => toggle(t.id)} aria-label={`Mark “${t.title}” ${done ? "not done" : "done"}`} />
                      </td>
                      <td>
                        <span className={styles.stack}>
                          <span className={styles.title}>{t.title}</span>
                          <span className={styles.sub}>{t.relatedTo}</span>
                        </span>
                      </td>
                      <td>
                        <span className={styles.assignee}>
                          <Avatar name={t.assignee} tone={assigneeTone[t.assignee] ?? "sky"} size="sm" />
                          {t.assignee}
                        </span>
                      </td>
                      <td className={cx(styles.due, t.dueState === "overdue" && !done && styles.overdue)}>{t.due}</td>
                      <td>
                        <Badge tone={priorityTone[t.priority]} size="sm">
                          {t.priority}
                        </Badge>
                      </td>
                      <td>
                        <Badge variant="tag" size="sm">
                          {t.status}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </Card>
      ) : (
        <div className={styles.board}>
          {columns.map((col, c) => {
            const items = shown.filter((t) => t.status === col);
            return (
              <section key={col} className={cx(styles.column, "u-rise")} style={{ animationDelay: `${200 + c * 70}ms` }} aria-label={col}>
                <header className={styles.columnHead}>
                  <Badge tone={statusTone[col]}>{col}</Badge>
                  <span className={styles.columnCount}>{items.length}</span>
                </header>
                {items.map((t) => (
                  <article key={t.id} className={cx(styles.card, "u-lift")}>
                    <span className={styles.cardTitle}>{t.title}</span>
                    <span className={styles.sub}>{t.relatedTo}</span>
                    <div className={styles.cardFoot}>
                      <Badge tone={priorityTone[t.priority]} size="sm">
                        {t.priority}
                      </Badge>
                      <span className={cx(styles.cardDue, t.dueState === "overdue" && styles.overdue)}>
                        <Icon name="clock" size={12} strokeWidth={2.2} />
                        {t.due}
                      </span>
                      <Avatar name={t.assignee} tone={assigneeTone[t.assignee] ?? "sky"} size="xs" />
                    </div>
                  </article>
                ))}
                {items.length === 0 && <span className={styles.columnEmpty}>No tasks</span>}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
