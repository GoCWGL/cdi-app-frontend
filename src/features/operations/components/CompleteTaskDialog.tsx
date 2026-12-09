"use client";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import type { ChecklistItem } from "../types";
import styles from "./CompleteTaskDialog.module.scss";

type CompletableTask = { title: string; checklist?: Pick<ChecklistItem, "done">[] };

type CompleteTaskDialogProps<T extends CompletableTask> = {
  /** The task about to be completed; null keeps the dialog closed. */
  task: T | null;
  onCancel: () => void;
  onConfirm: (task: T) => void;
};

/** "Mark this task complete?" so a stray click on a task's checkbox doesn't close it out. */
export function CompleteTaskDialog<T extends CompletableTask>({ task, onCancel, onConfirm }: CompleteTaskDialogProps<T>) {
  const total = task?.checklist?.length ?? 0;
  const left = task?.checklist?.filter((i) => !i.done).length ?? 0;
  return (
    <Modal
      open={Boolean(task)}
      onClose={onCancel}
      size="sm"
      title="Mark this task complete?"
      description="It moves to Completed. You can reopen it later if needed."
      icon={<IconTile icon="checkCircle" tone="success" size="lg" variant="solid" />}
      footer={
        <div className={styles.footer}>
          <Button type="button" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" variant="primary" icon="check" onClick={() => task && onConfirm(task)} autoFocus>
            Mark complete
          </Button>
        </div>
      }
    >
      {task && (
        <div className={styles.body}>
          <p className={styles.task}>{task.title}</p>
          {left > 0 && (
            <p className={styles.warn} role="note">
              <Icon name="alert" size={14} strokeWidth={2.2} />
              <span>
                {left} of {total} checklist {total === 1 ? "step isn’t" : "steps aren’t"} ticked yet.
              </span>
            </p>
          )}
        </div>
      )}
    </Modal>
  );
}
