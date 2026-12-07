"use client";

import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { cx } from "@/utils/cx";
import styles from "./ChoicesEditor.module.scss";

export const CHOICE_MAX = 200;
const MAX_CHOICES = 30;

type Props = {
  /** Labels the group, e.g. "Choices for Topics". */
  label: string;
  options: string[];
  onChange: (options: string[]) => void;
  /** How each choice looks to people filling in the form. */
  kind: "select" | "radio" | "checkboxes";
  compact?: boolean;
};

/**
 * One input per choice, so long choices are easy to read and edit. Enter adds
 * the next choice, Backspace on an empty one removes it, and pasting several
 * lines adds one choice per line.
 */
/** Grows a choice box to show its whole text, however long. */
function fit(el: HTMLTextAreaElement | null) {
  if (!el) return;
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight + 2}px`;
}

export function ChoicesEditor({ label, options, onChange, kind, compact }: Props) {
  const refs = useRef<(HTMLTextAreaElement | null)[]>([]);
  // The choice to focus once the change has rendered (a new row, or the one above a removed row).
  const pendingFocus = useRef<number | null>(null);
  const setFocus = (i: number) => {
    pendingFocus.current = i;
  };
  useEffect(() => {
    if (pendingFocus.current === null) return;
    refs.current[pendingFocus.current]?.focus();
    pendingFocus.current = null;
  });

  const list = options.length ? options : [""];
  const lowered = list.map((o) => o.trim().toLowerCase());
  const isDuplicate = (i: number) => !!lowered[i] && lowered.indexOf(lowered[i]) !== i;

  const update = (next: string[]) => onChange(next.slice(0, MAX_CHOICES));
  const setAt = (i: number, value: string) => update(list.map((o, j) => (j === i ? value : o)));
  const insertAfter = (i: number, values: string[] = [""]) => {
    if (list.length >= MAX_CHOICES) return;
    update([...list.slice(0, i + 1), ...values, ...list.slice(i + 1)]);
    setFocus(Math.min(i + values.length, MAX_CHOICES - 1));
  };
  const removeAt = (i: number) => {
    update(list.length === 1 ? [""] : list.filter((_, j) => j !== i));
    setFocus(Math.max(0, i - 1));
  };
  const move = (i: number, by: number) => {
    const next = [...list];
    const [item] = next.splice(i, 1);
    next.splice(i + by, 0, item);
    update(next);
    setFocus(i + by);
  };

  const onKeyDown = (i: number) => (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      insertAfter(i);
    } else if (e.key === "Backspace" && !list[i] && list.length > 1) {
      e.preventDefault();
      removeAt(i);
    } else if (e.key === "ArrowDown" && i < list.length - 1) {
      e.preventDefault();
      setFocus(i + 1);
    } else if (e.key === "ArrowUp" && i > 0) {
      e.preventDefault();
      setFocus(i - 1);
    }
  };

  // Pasting a list (one per line) fills several choices at once.
  const onPaste = (i: number) => (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const lines = e.clipboardData
      .getData("text")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) return;
    e.preventDefault();
    const [first, ...rest] = lines.map((l) => l.slice(0, CHOICE_MAX));
    const next = [...list];
    next[i] = list[i].trim() ? list[i] : first;
    const extra = list[i].trim() ? [first, ...rest] : rest;
    update([...next.slice(0, i + 1), ...extra, ...next.slice(i + 1)]);
    setFocus(Math.min(i + extra.length, MAX_CHOICES - 1));
  };

  return (
    <div className={cx(styles.editor, compact && styles.compact)} role="group" aria-label={label}>
      <ol className={styles.list}>
        {list.map((option, i) => (
          <li key={i} className={cx(styles.row, isDuplicate(i) && styles.duplicate)}>
            <span className={cx(styles.mark, styles[kind])} aria-hidden="true">
              {kind === "select" ? i + 1 : null}
            </span>
            <textarea
              ref={(el) => {
                refs.current[i] = el;
                fit(el);
              }}
              rows={1}
              value={option}
              // One choice per box: line breaks become spaces.
              onChange={(e) => (setAt(i, e.target.value.replace(/\s*\n\s*/g, " ")), fit(e.target))}
              onKeyDown={onKeyDown(i)}
              onPaste={onPaste(i)}
              placeholder={`Choice ${i + 1}`}
              maxLength={CHOICE_MAX}
              aria-label={`Choice ${i + 1}`}
              aria-invalid={isDuplicate(i) || undefined}
            />
            {isDuplicate(i) && <span className={styles.dupNote}>Repeated</span>}
            <span className={styles.tools}>
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move choice ${i + 1} up`}>
                <Icon name="chevronDown" size={13} strokeWidth={2} className={styles.up} />
              </button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label={`Move choice ${i + 1} down`}>
                <Icon name="chevronDown" size={13} strokeWidth={2} />
              </button>
              <button type="button" onClick={() => removeAt(i)} disabled={list.length === 1 && !option} aria-label={`Remove choice ${i + 1}`}>
                <Icon name="close" size={13} strokeWidth={2} />
              </button>
            </span>
          </li>
        ))}
      </ol>
      <button type="button" className={styles.addChoice} onClick={() => insertAfter(list.length - 1)} disabled={list.length >= MAX_CHOICES}>
        <Icon name="plus" size={13} strokeWidth={2.4} /> Add choice
      </button>
    </div>
  );
}
