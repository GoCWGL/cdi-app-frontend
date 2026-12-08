"use client";

import { useId, useRef, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Switch } from "@/components/ui/Switch";
import { mergeTags, safeColor } from "../lib/email-design";
import type { Align, EmailBlock } from "../types";
import styles from "./EmailDesigner.module.scss";

type Patch = Partial<Omit<EmailBlock, "id" | "type">> & Record<string, unknown>;

const aligns = [
  { value: "left", label: "Left" },
  { value: "center", label: "Center" },
  { value: "right", label: "Right" },
] as const;

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

/** A color well plus its hex code. "" means "use the email's default", when allowed. */
export function ColorField({ label, value, fallback, onChange, allowDefault }: { label: string; value: string; fallback: string; onChange: (v: string) => void; allowDefault?: boolean }) {
  const shown = safeColor(value, fallback);
  return (
    <div className={styles.field}>
      <span>{label}</span>
      <div className={styles.color}>
        <input type="color" aria-label={`${label} color`} value={shown.length === 4 ? `#${[...shown.slice(1)].map((c) => c + c).join("")}` : shown} onChange={(e) => onChange(e.target.value)} />
        <input aria-label={`${label} hex code`} value={value || (allowDefault ? "" : shown)} placeholder={allowDefault ? "Default" : shown} maxLength={7} onChange={(e) => onChange(e.target.value.trim())} />
        {allowDefault && value && (
          <button type="button" className={styles.linkButton} onClick={() => onChange("")}>
            Reset
          </button>
        )}
      </div>
    </div>
  );
}

function Range({ label, value, min, max, step = 1, unit, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit: string; onChange: (n: number) => void }) {
  return (
    <label className={styles.field}>
      <span>
        {label} <output className={styles.output}>{value}{unit}</output>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

function AlignField({ value, onChange }: { value: Align; onChange: (a: Align) => void }) {
  return (
    <div className={styles.field}>
      <span>Alignment</span>
      <SegmentedControl ariaLabel="Alignment" options={aligns} value={value} onChange={onChange} variant="muted" size="sm" fill />
    </div>
  );
}

/** A textarea with Bold / Italic / Link buttons and merge tags. */
function RichText({ label, value, rows, onChange }: { label: string; value: string; rows: number; onChange: (v: string) => void }) {
  const id = useId();
  const ref = useRef<HTMLTextAreaElement>(null);

  const wrap = (before: string, after: string, placeholder: string) => {
    const el = ref.current;
    if (!el) return;
    const { selectionStart: start, selectionEnd: end } = el;
    const picked = value.slice(start, end) || placeholder;
    onChange(value.slice(0, start) + before + picked + after + value.slice(end));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + picked.length);
    });
  };

  const insert = (text: string) => {
    const el = ref.current;
    const at = el ? el.selectionStart : value.length;
    onChange(value.slice(0, at) + text + value.slice(el ? el.selectionEnd : at));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(at + text.length, at + text.length);
    });
  };

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.toolbar} role="toolbar" aria-label="Formatting">
        <button type="button" onClick={() => wrap("**", "**", "bold text")} title="Bold">
          <strong>B</strong>
        </button>
        <button type="button" onClick={() => wrap("*", "*", "italic text")} title="Italic">
          <em>I</em>
        </button>
        <button type="button" onClick={() => wrap("[", "](https://)", "link text")} title="Link">
          <Icon name="link" size={13} strokeWidth={2.2} />
        </button>
        <select aria-label="Insert a personal detail" value="" onChange={(e) => e.target.value && insert(e.target.value)}>
          <option value="">Personalize…</option>
          {mergeTags.map((m) => (
            <option key={m.tag} value={m.tag}>
              {m.label}
            </option>
          ))}
        </select>
      </div>
      <textarea id={id} ref={ref} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} maxLength={5000} />
      <small>
        **bold**, *italic*, [text](https://link). A blank line starts a new paragraph.
      </small>
    </div>
  );
}

/** Settings for the selected block. */
export function BlockEditor({ block, accent, onChange }: { block: EmailBlock; accent: string; onChange: (patch: Patch) => void }) {
  switch (block.type) {
    case "logo":
      return (
        <>
          <Field label="Logo image URL" hint="A public https:// link to a PNG or JPG. Leave empty to show the text below instead.">
            <input type="url" value={block.src} onChange={(e) => onChange({ src: e.target.value })} placeholder="https://…/logo.png" />
          </Field>
          <Field label="Alt text">
            <input value={block.alt} onChange={(e) => onChange({ alt: e.target.value })} maxLength={120} />
          </Field>
          <Field label="Link (optional)">
            <input type="url" value={block.href} onChange={(e) => onChange({ href: e.target.value })} placeholder="https://yourwebsite.com" />
          </Field>
          <Range label="Width" value={block.width} min={40} max={400} unit="px" onChange={(width) => onChange({ width })} />
          <AlignField value={block.align} onChange={(align) => onChange({ align })} />
        </>
      );
    case "heading":
      return (
        <>
          <RichText label="Heading" rows={2} value={block.text} onChange={(text) => onChange({ text })} />
          <div className={styles.field}>
            <span>Size</span>
            <SegmentedControl
              ariaLabel="Heading size"
              options={[
                { value: "large", label: "Large" },
                { value: "medium", label: "Medium" },
                { value: "small", label: "Small" },
              ]}
              value={block.size}
              onChange={(size) => onChange({ size })}
              variant="muted"
              size="sm"
              fill
            />
          </div>
          <AlignField value={block.align} onChange={(align) => onChange({ align })} />
          <ColorField label="Color" value={block.color} fallback="#0f172a" allowDefault onChange={(color) => onChange({ color })} />
        </>
      );
    case "text":
      return (
        <>
          <RichText label="Text" rows={9} value={block.text} onChange={(text) => onChange({ text })} />
          <Range label="Font size" value={block.size} min={12} max={24} unit="px" onChange={(size) => onChange({ size })} />
          <AlignField value={block.align} onChange={(align) => onChange({ align })} />
          <ColorField label="Color" value={block.color} fallback="#334155" allowDefault onChange={(color) => onChange({ color })} />
        </>
      );
    case "image":
      return (
        <>
          <Field label="Image URL" hint="A public https:// link. Images on your computer need uploading somewhere public first.">
            <input type="url" value={block.src} onChange={(e) => onChange({ src: e.target.value })} placeholder="https://…/photo.jpg" />
          </Field>
          <Field label="Alt text" hint="Shown when images are blocked, and read aloud by screen readers.">
            <input value={block.alt} onChange={(e) => onChange({ alt: e.target.value })} maxLength={200} />
          </Field>
          <Field label="Link (optional)">
            <input type="url" value={block.href} onChange={(e) => onChange({ href: e.target.value })} placeholder="https://" />
          </Field>
          <Field label="Caption (optional)">
            <input value={block.caption} onChange={(e) => onChange({ caption: e.target.value })} maxLength={300} />
          </Field>
          <Range label="Width" value={block.width} min={20} max={100} step={5} unit="%" onChange={(width) => onChange({ width })} />
          <AlignField value={block.align} onChange={(align) => onChange({ align })} />
        </>
      );
    case "button":
      return (
        <>
          <Field label="Button text">
            <input value={block.label} onChange={(e) => onChange({ label: e.target.value })} maxLength={60} />
          </Field>
          <Field label="Link" hint="Where the button goes: https://…, mailto: or tel:">
            <input type="url" value={block.href} onChange={(e) => onChange({ href: e.target.value })} placeholder="https://" />
          </Field>
          <AlignField value={block.align} onChange={(align) => onChange({ align })} />
          <div className={styles.inline}>
            <span>Full width</span>
            <Switch checked={block.full} onChange={(full) => onChange({ full })} label="Full width button" />
          </div>
          <ColorField label="Button color" value={block.color} fallback={accent} onChange={(color) => onChange({ color })} />
          <ColorField label="Text color" value={block.textColor} fallback="#ffffff" onChange={(textColor) => onChange({ textColor })} />
          <Range label="Corner radius" value={block.radius} min={0} max={30} unit="px" onChange={(radius) => onChange({ radius })} />
        </>
      );
    case "divider":
      return (
        <>
          <ColorField label="Line color" value={block.color} fallback="#e2e8f0" onChange={(color) => onChange({ color })} />
          <Range label="Thickness" value={block.thickness} min={1} max={6} unit="px" onChange={(thickness) => onChange({ thickness })} />
        </>
      );
    case "spacer":
      return <Range label="Height" value={block.height} min={4} max={120} step={4} unit="px" onChange={(height) => onChange({ height })} />;
    case "footer":
      return (
        <>
          <RichText label="Footer text" rows={4} value={block.text} onChange={(text) => onChange({ text })} />
          <p className={styles.note}>
            <Icon name="shield" size={14} strokeWidth={2} /> An <strong>Unsubscribe</strong> link is always added under this text. Including your business’s mailing address here is a legal requirement in many countries.
          </p>
        </>
      );
  }
}
