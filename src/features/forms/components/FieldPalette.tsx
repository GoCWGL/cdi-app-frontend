"use client";

import { useMemo, useState } from "react";
import type { IconName } from "@/assets/icons/paths";
import { Icon } from "@/components/ui/Icon";
import { cx } from "@/utils/cx";
import { keyFromLabel } from "../lib/embed-code";
import { choiceTypes, fieldTypes, type FieldType, type FormField } from "../types";
import { ChoicesEditor } from "./ChoicesEditor";
import styles from "./FieldPalette.module.scss";

/** One element in the list: a contact field, or a custom field saved on a form. */
export type PaletteItem = { kind: "contact" | "custom"; field: FormField };

const contactItems: PaletteItem[] = [
  { label: "First name", type: "text", mapsTo: "first_name", required: true },
  { label: "Last name", type: "text", mapsTo: "last_name", required: false },
  { label: "Email", type: "email", mapsTo: "email", required: true },
  { label: "Phone", type: "phone", mapsTo: "phone", required: false },
  { label: "Company", type: "text", mapsTo: "company", required: false },
].map((f) => ({
  kind: "contact",
  field: { ...f, key: keyFromLabel(f.label), placeholder: "", options: [] } as FormField,
}));

const typeInfo = Object.fromEntries(fieldTypes.map((t) => [t.value, t])) as Record<FieldType, (typeof fieldTypes)[number]>;
// Types offered when making a custom field (email and phone are contact fields).
const customTypes = fieldTypes.filter((t) => t.value !== "email" && t.value !== "phone");

/** True when `f` is the same element as `item` (same contact field, or same input name). */
export function sameElement(f: FormField, item: FormField): boolean {
  return item.mapsTo ? f.mapsTo === item.mapsTo : f.key.toLowerCase() === item.key.toLowerCase();
}

type Props = {
  id: string;
  /** Custom fields saved on the workspace's forms. */
  library: FormField[];
  /** What's on the form now, to mark elements already added. */
  fields: FormField[];
  onAdd: (item: PaletteItem) => void;
  onDragStart: (item: PaletteItem) => void;
  onDragEnd: () => void;
};

/** The list of form elements to drag onto the form, with a custom field maker at the bottom. */
export function FieldPalette({ id, library, fields, onAdd, onDragStart, onDragEnd }: Props) {
  const [created, setCreated] = useState<FormField[]>([]);
  const [query, setQuery] = useState("");
  const [label, setLabel] = useState("");
  const [type, setType] = useState<FieldType>("text");
  const [choices, setChoices] = useState<string[]>(["", ""]);
  const [problem, setProblem] = useState<string | null>(null);

  // Saved custom fields (newest made here first), one per input name.
  const custom = useMemo(() => {
    const seen = new Set<string>();
    return [...created, ...library]
      .filter((f) => !f.mapsTo)
      .filter((f) => !seen.has(f.key.toLowerCase()) && seen.add(f.key.toLowerCase()))
      .map((f): PaletteItem => ({ kind: "custom", field: f }));
  }, [created, library]);

  const q = query.trim().toLowerCase();
  const matches = (item: PaletteItem) => !q || item.field.label.toLowerCase().includes(q) || typeInfo[item.field.type]?.label.toLowerCase().includes(q);

  const make = () => {
    const name = label.trim();
    if (!name) return setProblem("Give the field a label.");
    const options = choiceTypes.includes(type) ? [...new Set(choices.map((c) => c.trim()).filter(Boolean))] : [];
    if (choiceTypes.includes(type) && options.length === 0) return setProblem("Add at least one choice.");
    const taken = new Set([...fields, ...library, ...created].map((f) => f.key.toLowerCase()));
    const base = keyFromLabel(name);
    let key = base;
    for (let n = 2; taken.has(key.toLowerCase()); n++) key = `${base.slice(0, 44)}_${n}`;
    const field: FormField = { key, label: name, type, required: false, mapsTo: "", placeholder: "", options };
    setCreated((prev) => [field, ...prev]);
    onAdd({ kind: "custom", field });
    setLabel("");
    setChoices(["", ""]);
    setProblem(null);
  };

  const renderItem = (item: PaletteItem) => {
    const onForm = fields.some((f) => sameElement(f, item.field));
    const info = typeInfo[item.field.type];
    return (
      <li
        key={`${item.kind}-${item.field.mapsTo || item.field.key}`}
        className={cx(styles.item, onForm && styles.onForm)}
        draggable
        onDragStart={(e) => {
          e.dataTransfer.effectAllowed = "copyMove";
          e.dataTransfer.setData("text/plain", item.field.label);
          onDragStart(item);
        }}
        onDragEnd={onDragEnd}
      >
        <span className={styles.grip} aria-hidden="true">
          <Icon name={(info?.icon ?? "edit") as IconName} size={14} strokeWidth={2} />
        </span>
        <span className={styles.text}>
          <span className={styles.name}>{item.field.label}</span>
          <span className={styles.meta}>
            {item.kind === "contact" ? "Fills contact" : info?.label}
            {item.field.options.length > 0 && ` · ${item.field.options.length} choices`}
          </span>
        </span>
        {onForm ? (
          <span className={styles.added}>
            <Icon name="check" size={12} strokeWidth={2.6} /> Added
          </span>
        ) : (
          <button type="button" className={styles.add} onClick={() => onAdd(item)} aria-label={`Add ${item.field.label} to the form`}>
            <Icon name="plus" size={14} strokeWidth={2.4} />
          </button>
        )}
      </li>
    );
  };

  const shownCustom = custom.filter(matches);

  return (
    <aside className={styles.palette} aria-label="Form elements">
      <div className={styles.head}>
        <h3 className={styles.title}>Form elements</h3>
        <span className={styles.search}>
          <Icon name="search" size={13} strokeWidth={2} />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search elements" aria-label="Search form elements" />
        </span>
      </div>

      <div className={styles.scroll}>
        <section>
          <h4 className={styles.group}>Contact details</h4>
          <ul className={styles.list}>{contactItems.filter(matches).map(renderItem)}</ul>
        </section>

        <section>
          <h4 className={styles.group}>Custom fields</h4>
          {shownCustom.length > 0 ? (
            <ul className={styles.list}>{shownCustom.map(renderItem)}</ul>
          ) : (
            <p className={styles.empty}>{q ? "No custom field matches." : "Custom fields you create are saved here to reuse on any form."}</p>
          )}
        </section>
      </div>

      <section className={styles.maker} aria-labelledby={`${id}-maker`}>
        <h4 id={`${id}-maker`} className={styles.group}>
          <Icon name="plus" size={13} strokeWidth={2.4} /> Add custom field
        </h4>
        <input
          value={label}
          onChange={(e) => (setLabel(e.target.value), setProblem(null))}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), make())}
          placeholder="Label, e.g. Insurance provider"
          maxLength={80}
          aria-label="New field label"
        />
        <select value={type} onChange={(e) => setType(e.target.value as FieldType)} aria-label="New field type">
          {customTypes.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        {choiceTypes.includes(type) && (
          <ChoicesEditor
            compact
            label="Choices for the new field"
            kind={type as "select" | "radio" | "checkboxes"}
            options={choices}
            onChange={(next) => (setChoices(next), setProblem(null))}
          />
        )}
        {problem && (
          <p className={styles.problem} role="alert">
            {problem}
          </p>
        )}
        <button type="button" className={styles.create} onClick={make}>
          Create and add
        </button>
      </section>
    </aside>
  );
}
