"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import type { IconName } from "@/assets/icons/paths";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { Switch } from "@/components/ui/Switch";
import { toneClass, type Tone } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import type { Automation, AutomationAction, AutomationActionKind, AutomationInput, AutomationResult, AutomationsData } from "../types";
import styles from "./AutomationBuilderModal.module.scss";

export const actionMeta: Record<AutomationActionKind, { label: string; icon: IconName; tone: Tone; hint: string }> = {
  add_tag: { label: "Add a tag", icon: "tag", tone: "amber", hint: "Adds the tag to the contact (it’s created if it doesn’t exist)." },
  create_task: { label: "Create a task", icon: "checkSquare", tone: "teal", hint: "Adds a task to the Tasks board, assigned to a teammate if you pick one." },
  notify: { label: "Notify a teammate", icon: "bell", tone: "info", hint: "Sends an in-app notice with a link to the submission." },
};

const blank: AutomationInput = { name: "", description: "", formId: null, active: true, actions: [] };
const newAction = (kind: AutomationActionKind): AutomationAction => ({
  kind,
  text: kind === "create_task" ? "Follow up with {name}" : "",
  userId: null,
  days: kind === "create_task" ? 1 : 0,
});

type Props = {
  open: boolean;
  automation?: Automation;
  /** A template's starting values for a new automation. */
  start?: AutomationInput;
  forms: AutomationsData["forms"];
  staff: AutomationsData["staff"];
  onClose: () => void;
  onSave: (input: AutomationInput) => Promise<AutomationResult>;
  onSaved: (automation: Automation) => void;
  onDelete?: () => Promise<{ ok: true } | { ok: false; error: string }>;
};

/** New / edit automation: when a form (or any form) is submitted, run these actions in order. */
export function AutomationBuilderModal({ open, automation, start, forms, staff, onClose, onSave, onSaved, onDelete }: Props) {
  const id = useId();
  const [state, setState] = useState<AutomationInput>(() =>
    automation
      ? { name: automation.name, description: automation.description, formId: automation.formId, active: automation.active, actions: automation.actions }
      : (start ?? blank),
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const set = <K extends keyof AutomationInput>(key: K, value: AutomationInput[K]) => setState((s) => ({ ...s, [key]: value }));
  const setAction = (i: number, patch: Partial<AutomationAction>) =>
    setState((s) => ({ ...s, actions: s.actions.map((a, j) => (j === i ? { ...a, ...patch } : a)) }));
  const move = (i: number, by: number) =>
    setState((s) => {
      const actions = [...s.actions];
      const [item] = actions.splice(i, 1);
      actions.splice(i + by, 0, item);
      return { ...s, actions };
    });

  // An automation whose form was deleted keeps pointing at it until it's changed.
  const missingForm = state.formId !== null && !forms.some((f) => f.id === state.formId);

  const problem = (): string | null => {
    if (!state.name.trim()) return "Give the automation a name.";
    if (missingForm) return "Its form was deleted. Choose another form, or Any form.";
    if (state.actions.length === 0) return "Add at least one action.";
    for (const a of state.actions) {
      if (a.kind === "add_tag" && !a.text.trim()) return "Name the tag to add.";
      if (a.kind === "create_task" && !a.text.trim()) return "Give the task a title.";
      if (a.kind === "notify" && !a.userId) return "Choose who to notify.";
    }
    return null;
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const issue = problem();
    if (issue) return setError(issue);
    setError(null);
    startTransition(async () => {
      const res = await onSave({ ...state, name: state.name.trim() });
      if (!res.ok) return setError(res.error);
      onSaved(res.automation);
      onClose();
    });
  };

  const remove = () => {
    if (!onDelete || !window.confirm(`Delete “${automation?.name}”? What it already did (tags, tasks) stays.`)) return;
    startTransition(async () => {
      const res = await onDelete();
      if (!res.ok) return setError(res.error);
      onClose();
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={automation ? "Edit automation" : "New automation"}
      description="Runs every time someone submits a form: the steps happen in order, right away."
      icon={<IconTile icon="zap" tone="primary" />}
      footer={
        <>
          {onDelete && (
            <Button type="button" variant="danger" size="md" icon="trash" onClick={remove} disabled={pending} className={styles.delete}>
              Delete
            </Button>
          )}
          <Button type="button" variant="glass" size="md" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form={`${id}-form`} variant="primary" size="md" icon="check" disabled={pending}>
            {pending ? "Saving…" : automation ? "Save automation" : "Create automation"}
          </Button>
        </>
      }
    >
      <form id={`${id}-form`} className={styles.form} onSubmit={submit} noValidate>
        <section className={styles.section}>
          <label htmlFor={`${id}-name`} className={styles.label}>
            Name
          </label>
          <input
            id={`${id}-name`}
            className={styles.nameInput}
            value={state.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="e.g. Consultation follow-up"
            maxLength={120}
            autoComplete="off"
            autoFocus
          />
          <input
            aria-label="Description"
            value={state.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="What it’s for (optional)"
            maxLength={300}
            autoComplete="off"
          />
        </section>

        <section className={styles.section}>
          <span className={styles.label}>Trigger</span>
          <div className={cx(styles.trigger, toneClass("primary"))}>
            <span className={styles.when}>When</span>
            <Icon name="clipboard" size={15} strokeWidth={2.2} />
            <span>a form is submitted</span>
            <select
              aria-label="Which form"
              value={state.formId ?? ""}
              onChange={(e) => set("formId", e.target.value || null)}
              className={styles.formPick}
            >
              <option value="">Any form</option>
              {missingForm && <option value={state.formId ?? ""}>Deleted form</option>}
              {forms.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                  {f.status === "Live" ? "" : ` (${f.status})`}
                </option>
              ))}
            </select>
          </div>
          {forms.length === 0 && <p className={styles.help}>You haven’t made any forms yet. This will run once you publish one.</p>}
        </section>

        <fieldset className={styles.section}>
          <legend className={styles.label}>Then</legend>
          <p className={styles.help}>
            Use <code>{"{name}"}</code>, <code>{"{email}"}</code> or <code>{"{form}"}</code> in a tag, task or note to fill in the submission’s details.
          </p>
          <ol className={styles.actions}>
            {state.actions.map((a, i) => {
              const meta = actionMeta[a.kind];
              return (
                <li key={i} className={styles.action}>
                  <div className={styles.actionHead}>
                    <span className={cx(styles.badge, toneClass(meta.tone))}>
                      <Icon name={meta.icon} size={14} strokeWidth={2.2} />
                    </span>
                    <span className={styles.actionName}>
                      {i + 1}. {meta.label}
                    </span>
                    <span className={styles.tools}>
                      <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">
                        <Icon name="chevronDown" size={14} strokeWidth={2.2} className={styles.up} />
                      </button>
                      <button type="button" onClick={() => move(i, 1)} disabled={i === state.actions.length - 1} aria-label="Move down">
                        <Icon name="chevronDown" size={14} strokeWidth={2.2} />
                      </button>
                      <button
                        type="button"
                        onClick={() => set("actions", state.actions.filter((_, j) => j !== i))}
                        aria-label={`Remove step ${i + 1}`}
                      >
                        <Icon name="trash" size={14} strokeWidth={2} />
                      </button>
                    </span>
                  </div>
                  <div className={styles.inputs}>
                    {a.kind === "add_tag" && (
                      <label className={styles.grow}>
                        <span>Tag</span>
                        <input value={a.text} onChange={(e) => setAction(i, { text: e.target.value })} placeholder="e.g. Hot lead" maxLength={40} />
                      </label>
                    )}
                    {a.kind === "create_task" && (
                      <>
                        <label className={styles.grow}>
                          <span>Task title</span>
                          <input value={a.text} onChange={(e) => setAction(i, { text: e.target.value })} placeholder="e.g. Call {name}" maxLength={200} />
                        </label>
                        <label className={styles.field}>
                          <span>Assign to</span>
                          <select value={a.userId ?? ""} onChange={(e) => setAction(i, { userId: e.target.value || null })}>
                            <option value="">Nobody</option>
                            {staff.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className={styles.days}>
                          <span>Due in (days)</span>
                          <input
                            type="number"
                            min={0}
                            max={365}
                            value={a.days}
                            onChange={(e) => setAction(i, { days: Math.max(0, Math.min(365, Math.trunc(Number(e.target.value) || 0))) })}
                          />
                        </label>
                      </>
                    )}
                    {a.kind === "notify" && (
                      <>
                        <label className={styles.field}>
                          <span>Who</span>
                          <select value={a.userId ?? ""} onChange={(e) => setAction(i, { userId: e.target.value || null })}>
                            <option value="">Choose a teammate</option>
                            {staff.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className={styles.grow}>
                          <span>Note (optional)</span>
                          <input value={a.text} onChange={(e) => setAction(i, { text: e.target.value })} placeholder="e.g. {name} wants a call back" maxLength={200} />
                        </label>
                      </>
                    )}
                  </div>
                  <p className={styles.hint}>{meta.hint}</p>
                </li>
              );
            })}
          </ol>
          {state.actions.length < 10 && (
            <div className={styles.add}>
              {(Object.keys(actionMeta) as AutomationActionKind[]).map((kind) => (
                <Button key={kind} type="button" variant="glass" size="sm" icon={actionMeta[kind].icon} onClick={() => set("actions", [...state.actions, newAction(kind)])}>
                  {actionMeta[kind].label}
                </Button>
              ))}
            </div>
          )}
        </fieldset>

        <div className={styles.activeRow}>
          <span>
            <strong>{state.active ? "Active" : "Paused"}</strong>
            <span className={styles.help}>{state.active ? " — runs on every matching submission." : " — saved, but won’t run."}</span>
          </span>
          <Switch checked={state.active} onChange={(v) => set("active", v)} label={state.active ? "Pause automation" : "Activate automation"} />
        </div>

        {error && (
          <p className={styles.error} role="alert">
            <Icon name="alert" size={14} strokeWidth={2.2} /> {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
