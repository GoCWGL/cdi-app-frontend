"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { cx } from "@/utils/cx";
import { keyFromLabel } from "../lib/embed-code";
import {
  choiceTypes,
  contactTargets,
  contactTypes,
  fieldTypes,
  formPurposes,
  formStatuses,
  type ContactTarget,
  type CrmForm,
  type FieldType,
  type FormField,
  type FormInput,
  type FormResult,
} from "../types";
import styles from "./FormBuilderModal.module.scss";
import { ChoicesEditor } from "./ChoicesEditor";
import { FieldPalette, sameElement, type PaletteItem } from "./FieldPalette";

type Draft = FormField & { uid: number; keyEdited: boolean };

type FormBuilderModalProps = {
  open: boolean;
  onClose: () => void;
  /** The form to edit; none for a new one. */
  form?: CrmForm;
  onSave: (input: FormInput) => Promise<FormResult>;
  onSaved?: (form: CrmForm) => void;
  onDelete?: () => Promise<{ ok: true } | { ok: false; error: string }>;
  /** Custom fields saved on other forms, offered again in the element list. */
  library?: FormField[];
};

type DragItem = { kind: "palette"; item: PaletteItem } | { kind: "field"; uid: number };

let nextUid = 1;

type AfterSubmit = "message" | "redirect";

/** The link as a full web address ("yourpractice.com/thanks" → "https://yourpractice.com/thanks"), or null if it isn't one. */
function toLink(value: string): string | null {
  const raw = value.trim();
  if (!raw) return null;
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".") ? url.href : null;
  } catch {
    return null;
  }
}

const field = (label: string, mapsTo: ContactTarget, extra: Partial<FormField> = {}): Draft => ({
  uid: nextUid++,
  key: keyFromLabel(label),
  label,
  type: mapsTo === "email" ? "email" : mapsTo === "phone" ? "phone" : "text",
  required: mapsTo === "first_name" || mapsTo === "email",
  mapsTo,
  placeholder: "",
  options: [],
  keyEdited: false,
  ...extra,
});

const statusHint = { Draft: "Not accepting submissions", Live: "Accepting submissions", Paused: "Temporarily closed" } as const;

function start(form?: CrmForm) {
  return {
    name: form?.name ?? "",
    purpose: form?.purpose ?? "Lead capture",
    status: form?.status ?? "Draft",
    fields: form
      ? form.fields.map((f) => ({ ...f, uid: nextUid++, keyEdited: true }))
      : [field("First name", "first_name"), field("Last name", "last_name"), field("Email", "email")],
    tags: form?.tags.join(", ") ?? "",
    submitLabel: form?.submitLabel ?? "Submit",
    successMessage: form?.successMessage ?? "Thanks! We’ll be in touch soon.",
    redirectUrl: form?.redirectUrl ?? "",
    afterSubmit: (form?.redirectUrl ? "redirect" : "message") as AfterSubmit,
  } satisfies Omit<FormInput, "fields" | "tags"> & { fields: Draft[]; tags: string; afterSubmit: AfterSubmit };
}

/** Builds a form: its fields, which contact field each fills, and what happens after someone submits. */
export function FormBuilderModal({ open, onClose, form, library = [], onSave, onSaved, onDelete }: FormBuilderModalProps) {
  const id = useId();
  const [state, setState] = useState(() => start(form));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const close = () => {
    setState(start(form));
    setError(null);
    onClose();
  };

  const set = <K extends keyof typeof state>(key: K, value: (typeof state)[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
    setError(null);
  };

  const setField = (uid: number, patch: Partial<Draft>) =>
    set(
      "fields",
      state.fields.map((f) => {
        if (f.uid === uid) {
          const next = { ...f, ...patch };
          // The input name follows the label until someone edits it.
          if (patch.label !== undefined && !f.keyEdited) next.key = keyFromLabel(patch.label);
          if (patch.mapsTo === "email") next.type = "email";
          if (patch.type && !contactTypes.includes(patch.type)) next.mapsTo = "";
          return next;
        }
        // One field per contact field: picking it here frees it elsewhere.
        return patch.mapsTo && f.mapsTo === patch.mapsTo ? { ...f, mapsTo: "" } : f;
      }),
    );

  // Drag and drop: from the element list (copy) or within the form (move).
  const [drag, setDrag] = useState<DragItem | null>(null);
  const [dropAt, setDropAt] = useState<number | null>(null);
  const [armed, setArmed] = useState<number | null>(null);
  const endDrag = () => {
    setDrag(null);
    setDropAt(null);
    setArmed(null);
  };

  /** Adds an element at `index`. A contact field already on the form is moved there instead. */
  const insert = (item: PaletteItem, index: number) => {
    const existing = state.fields.findIndex((f) => sameElement(f, item.field));
    const fields = [...state.fields];
    if (existing >= 0) {
      const [moved] = fields.splice(existing, 1);
      fields.splice(existing < index ? index - 1 : index, 0, moved);
    } else {
      fields.splice(index, 0, { ...item.field, options: [...item.field.options], uid: nextUid++, keyEdited: true });
    }
    set("fields", fields);
  };

  const drop = (index: number) => {
    if (drag?.kind === "palette") insert(drag.item, index);
    if (drag?.kind === "field") {
      const from = state.fields.findIndex((f) => f.uid === drag.uid);
      if (from >= 0 && from !== index && from + 1 !== index) {
        const fields = [...state.fields];
        const [moved] = fields.splice(from, 1);
        fields.splice(from < index ? index - 1 : index, 0, moved);
        set("fields", fields);
      }
    }
    endDrag();
  };

  const move = (index: number, by: number) => {
    const fields = [...state.fields];
    const [item] = fields.splice(index, 1);
    fields.splice(index + by, 0, item);
    set("fields", fields);
  };

  const used = new Set(state.fields.map((f) => f.mapsTo));
  const savesName = used.has("first_name") || used.has("last_name") || used.has("email");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!state.name.trim()) return setError("Give the form a name.");
    if (state.fields.length === 0) return setError("Add at least one field.");
    if (state.fields.some((f) => !f.label.trim())) return setError("Give every field a label.");
    if (state.status === "Live" && !savesName)
      return setError("Before going live, set a first name, last name or email field so submissions can become contacts.");
    let redirectUrl = "";
    if (state.afterSubmit === "redirect") {
      const link = toLink(state.redirectUrl);
      if (!link) return setError("Enter the page to send people to, like https://yourpractice.com/thank-you.");
      redirectUrl = link;
    }
    startTransition(async () => {
      const res = await onSave({
        name: state.name,
        purpose: state.purpose,
        status: state.status,
        submitLabel: state.submitLabel,
        successMessage: state.successMessage,
        redirectUrl,
        fields: state.fields.map((f) => ({
          key: f.key,
          label: f.label,
          type: f.type,
          required: f.required,
          mapsTo: f.mapsTo,
          placeholder: f.placeholder,
          options: f.options.map((o) => o.trim()).filter(Boolean),
        })),
        tags: state.tags.split(",").map((t) => t.trim()).filter(Boolean),
      });
      if (!res.ok) return setError(res.error);
      onSaved?.(res.form);
      close();
    });
  };

  const remove = () => {
    if (!onDelete || !window.confirm(`Delete “${form?.name}”? Embedded copies stop working. Contacts it added stay.`)) return;
    startTransition(async () => {
      const res = await onDelete();
      if (!res.ok) return setError(res.error);
      close();
    });
  };

  return (
    <Modal
      open={open}
      onClose={close}
      size="xl"
      title={form ? "Edit form" : "New form"}
      description="Every submission is added to Contacts as a Lead. Pick which fields fill the contact’s first and last name."
      icon={<IconTile icon="clipboard" tone="primary" />}
      footer={
        <>
          {onDelete && (
            <Button type="button" variant="danger" size="md" icon="trash" onClick={remove} disabled={pending} className={styles.delete}>
              Delete
            </Button>
          )}
          <Button type="button" variant="glass" size="md" onClick={close} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form={`${id}-form`} variant="primary" size="md" icon="check" disabled={pending}>
            {pending ? "Saving…" : form ? "Save form" : "Create form"}
          </Button>
        </>
      }
    >
      <form id={`${id}-form`} className={styles.builder} onSubmit={submit} noValidate>
        <FieldPalette
          id={id}
          library={library}
          fields={state.fields}
          onAdd={(item) => insert(item, state.fields.length)}
          onDragStart={(item) => setDrag({ kind: "palette", item })}
          onDragEnd={endDrag}
        />
        <div className={styles.form}>
        <section className={styles.section}>
          <label htmlFor={`${id}-name`} className={styles.label}>
            Form name
          </label>
          <input
            id={`${id}-name`}
            className={styles.nameInput}
            value={state.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="e.g. Free consultation request"
            maxLength={120}
            autoComplete="off"
            autoFocus
            aria-required="true"
          />
          <div className={styles.row}>
            <label className={styles.inlineField}>
              <span>Purpose</span>
              <select value={state.purpose} onChange={(e) => set("purpose", e.target.value as FormInput["purpose"])}>
                {formPurposes.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <div className={styles.statuses} role="radiogroup" aria-label="Status">
              {formStatuses.map((s) => (
                <label key={s} className={cx(styles.status, state.status === s && styles.statusOn, styles[`s${s}`])}>
                  <input type="radio" name={`${id}-status`} checked={state.status === s} onChange={() => set("status", s)} className="sr-only" />
                  <span className={styles.statusDot} aria-hidden="true" />
                  <span className={styles.statusText}>
                    <span>{s}</span>
                    <span className={styles.statusHint}>{statusHint[s]}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        </section>

        <fieldset className={styles.section}>
          <legend className={styles.label}>Fields</legend>
          <p className={styles.help}>
            Drag elements from the left, or click <strong>+</strong>. <strong>Saves to</strong> decides which contact field an answer fills;
            the <strong>input name</strong> is what an embedded form sends.
          </p>
          <ol
            className={cx(styles.fields, styles.canvas, drag && styles.canvasActive)}
            onDragOver={(e) => {
              if (!drag) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = drag.kind === "field" ? "move" : "copy";
            }}
            onDrop={(e) => {
              e.preventDefault();
              drop(dropAt ?? state.fields.length);
            }}
          >
            {state.fields.map((f, i) => (
              <li
                key={f.uid}
                className={cx(
                  styles.fieldCard,
                  f.mapsTo && styles.mapped,
                  drag?.kind === "field" && drag.uid === f.uid && styles.dragging,
                  dropAt === i && styles.dropBefore,
                  dropAt === i + 1 && i === state.fields.length - 1 && styles.dropAfter,
                )}
                draggable={armed === f.uid}
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", f.label);
                  setDrag({ kind: "field", uid: f.uid });
                }}
                onDragEnd={endDrag}
                onDragOver={(e) => {
                  if (!drag) return;
                  const box = e.currentTarget.getBoundingClientRect();
                  setDropAt(e.clientY < box.top + box.height / 2 ? i : i + 1);
                }}
              >
                <div className={styles.fieldTop}>
                  <span
                    className={styles.handle}
                    title="Drag to reorder"
                    aria-hidden="true"
                    onPointerDown={() => setArmed(f.uid)}
                    onPointerUp={() => setArmed(null)}
                  >
                    <Icon name="grid" size={13} strokeWidth={2} />
                  </span>
                  <input
                    aria-label={`Field ${i + 1} label`}
                    className={styles.labelInput}
                    value={f.label}
                    onChange={(e) => setField(f.uid, { label: e.target.value })}
                    placeholder="Label people see"
                    maxLength={80}
                  />
                  <select aria-label={`Field ${i + 1} type`} value={f.type} onChange={(e) => setField(f.uid, { type: e.target.value as FieldType })}>
                    {fieldTypes.map((t) => (
                      <option
                        key={t.value}
                        value={t.value}
                        disabled={(f.mapsTo === "email" && t.value !== "email") || (!!f.mapsTo && !contactTypes.includes(t.value))}
                      >
                        {t.label}
                      </option>
                    ))}
                  </select>
                  {contactTypes.includes(f.type) ? (
                    <select
                      aria-label={`Field ${i + 1} saves to`}
                      className={cx(styles.target, f.mapsTo && styles.targetOn)}
                      value={f.mapsTo}
                      onChange={(e) => setField(f.uid, { mapsTo: e.target.value as ContactTarget })}
                    >
                      {contactTargets.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.value ? `Saves to: ${t.label}${used.has(t.value) && f.mapsTo !== t.value ? " (move here)" : ""}` : t.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className={styles.customTag}>
                      <Icon name="tag" size={13} strokeWidth={2} /> Custom field
                    </span>
                  )}
                </div>
                <div className={styles.fieldBottom}>
                  <label className={styles.keyField}>
                    <span>Input name</span>
                    <input
                      value={f.key}
                      onChange={(e) => setField(f.uid, { key: e.target.value.replace(/[^A-Za-z0-9_-]/g, ""), keyEdited: true })}
                      maxLength={48}
                      spellCheck={false}
                      autoComplete="off"
                    />
                  </label>
                  {choiceTypes.includes(f.type) ? (
                    <span className={styles.grow} />
                  ) : f.type === "consent" ? (
                    <p className={cx(styles.grow, styles.consentHint)}>People tick a box next to the label, e.g. “I agree to be contacted about my appointment.”</p>
                  ) : f.type === "date" ? (
                    <span className={styles.grow} />
                  ) : (
                    <label className={styles.grow}>
                      <span>Placeholder</span>
                      <input value={f.placeholder} onChange={(e) => setField(f.uid, { placeholder: e.target.value })} maxLength={80} />
                    </label>
                  )}
                  <label className={styles.check}>
                    <input type="checkbox" checked={f.required} onChange={(e) => setField(f.uid, { required: e.target.checked })} />
                    Required
                  </label>
                  <div className={styles.tools}>
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${f.label || "field"} up`}>
                      <Icon name="chevronDown" size={14} strokeWidth={2} className={styles.up} />
                    </button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === state.fields.length - 1} aria-label={`Move ${f.label || "field"} down`}>
                      <Icon name="chevronDown" size={14} strokeWidth={2} />
                    </button>
                    <button type="button" onClick={() => set("fields", state.fields.filter((x) => x.uid !== f.uid))} aria-label={`Remove ${f.label || "field"}`}>
                      <Icon name="trash" size={14} strokeWidth={2} />
                    </button>
                  </div>
                </div>
                {choiceTypes.includes(f.type) && (
                  <div className={styles.choicesRow}>
                    <span className={styles.choicesLabel}>
                      Choices
                      <span className={styles.choicesHint}>Press Enter for the next one, or paste a list</span>
                    </span>
                    <ChoicesEditor
                      label={`Choices for ${f.label || `field ${i + 1}`}`}
                      kind={f.type as "select" | "radio" | "checkboxes"}
                      options={f.options}
                      onChange={(options) => setField(f.uid, { options })}
                    />
                  </div>
                )}
              </li>
            ))}
            <li
              className={cx(styles.dropEnd, dropAt === state.fields.length && state.fields.length === 0 && styles.dropEndOn)}
              onDragOver={() => drag && setDropAt(state.fields.length)}
            >
              <Icon name="plus" size={14} strokeWidth={2} />
              {state.fields.length === 0 ? "Drag form elements here" : "Drop here to add at the end"}
            </li>
          </ol>
        </fieldset>

        <fieldset className={styles.section}>
          <legend className={styles.label}>After someone submits</legend>
          <div className={styles.grid}>
            <label className={styles.stack}>
              <span>Tag new contacts</span>
              <input value={state.tags} onChange={(e) => set("tags", e.target.value)} placeholder="Website, Consult request" maxLength={400} />
            </label>
            <label className={styles.stack}>
              <span>Button text</span>
              <input value={state.submitLabel} onChange={(e) => set("submitLabel", e.target.value)} maxLength={40} />
            </label>
            <div className={cx(styles.stack, styles.wide)}>
              <span>Then</span>
              <div className={styles.afterChoices} role="radiogroup" aria-label="After someone submits">
                {(
                  [
                    { value: "message", title: "Show a thank-you message", hint: "Stays on the form" },
                    { value: "redirect", title: "Redirect to a link", hint: "e.g. your own thank-you page" },
                  ] as const
                ).map((o) => (
                  <label key={o.value} className={cx(styles.afterChoice, state.afterSubmit === o.value && styles.afterOn)}>
                    <input
                      type="radio"
                      name={`${id}-after`}
                      checked={state.afterSubmit === o.value}
                      onChange={() => set("afterSubmit", o.value)}
                      className="sr-only"
                    />
                    <Icon name={o.value === "message" ? "message" : "externalLink"} size={16} strokeWidth={2} />
                    <span className={styles.statusText}>
                      <span>{o.title}</span>
                      <span className={styles.statusHint}>{o.hint}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
            {state.afterSubmit === "message" ? (
              <label className={cx(styles.stack, styles.wide)}>
                <span>Thank-you message</span>
                <input value={state.successMessage} onChange={(e) => set("successMessage", e.target.value)} maxLength={300} />
              </label>
            ) : (
              <label className={cx(styles.stack, styles.wide)}>
                <span>Redirect link</span>
                <span className={styles.linkRow}>
                  <input
                    type="url"
                    inputMode="url"
                    value={state.redirectUrl}
                    onChange={(e) => set("redirectUrl", e.target.value)}
                    onBlur={() => {
                      const link = toLink(state.redirectUrl);
                      if (link) set("redirectUrl", link);
                    }}
                    placeholder="https://yourpractice.com/thank-you"
                    maxLength={500}
                    autoFocus={!state.redirectUrl}
                    aria-required="true"
                  />
                  {toLink(state.redirectUrl) && (
                    <a className={styles.testLink} href={toLink(state.redirectUrl)!} target="_blank" rel="noreferrer">
                      <Icon name="externalLink" size={14} strokeWidth={2} /> Test
                    </a>
                  )}
                </span>
                <span className={styles.fieldHint}>After submitting, people go straight to this page, even when the form is embedded on your site.</span>
              </label>
            )}
          </div>
        </fieldset>

        {error && (
          <p className={styles.error} role="alert">
            <Icon name="alert" size={14} strokeWidth={2} /> {error}
          </p>
        )}
        </div>
      </form>
    </Modal>
  );
}
