"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { createTask } from "../actions/tasks";
import type { TaskAssignee } from "../types";
import { TaskFormModal } from "./TaskFormModal";
import styles from "./NewTaskButton.module.scss";

/** "New task" button that opens the task popup, then confirms who was notified. */
export function NewTaskButton({ assignees, currentUserId }: { assignees: TaskAssignee[]; currentUserId: string }) {
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <>
      <Button variant="primary" icon="plus" raised onClick={() => setOpen(true)}>
        New task
      </Button>
      <TaskFormModal
        open={open}
        onClose={() => setOpen(false)}
        assignees={assignees}
        currentUserId={currentUserId}
        onSubmit={createTask}
        onCreated={(res) => {
          const person = assignees.find((a) => a.name === res.assignee);
          setToast(
            !person
              ? `“${res.title}” added to the team’s tasks.`
              : person.id === currentUserId
                ? `“${res.title}” added to your tasks.`
                : `“${res.title}” assigned. ${res.assignee} has been notified.`,
          );
        }}
      />
      <div className={styles.region} role="status" aria-live="polite">
        {toast && (
          <div className={styles.toast}>
            <span className={styles.toastIcon}>
              <Icon name="check" size={14} strokeWidth={2.6} />
            </span>
            <span className={styles.toastText}>{toast}</span>
            <button type="button" className={styles.toastClose} onClick={() => setToast(null)} aria-label="Dismiss">
              <Icon name="close" size={14} strokeWidth={2} />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
