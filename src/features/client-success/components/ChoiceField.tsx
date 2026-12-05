"use client";

import { useState } from "react";
import { SelectField, TextField } from "@/components/ui/Field";
import styles from "./AddLeadPanel.module.scss";

const CUSTOM = "__custom__";

type ChoiceFieldProps = {
  id: string;
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  /** Placeholder for the custom text box. */
  placeholder?: string;
  /** Adds a blank first option with this label, for an optional choice. */
  emptyLabel?: string;
};

/**
 * A dropdown with a "Custom…" option at the end. Picking it shows a text box
 * so a value that isn't listed can be typed in instead of lost. While custom,
 * `value` is the typed text ("" until something is typed).
 */
export function ChoiceField({ id, label, options, value, onChange, placeholder, emptyLabel }: ChoiceFieldProps) {
  const [picked, setPicked] = useState(false);
  const custom = picked || (value !== "" && !options.includes(value));

  return (
    <div className={styles.choice}>
      <SelectField
        id={id}
        label={label}
        options={[...(emptyLabel ? [{ value: "", label: emptyLabel }] : []), ...options, { value: CUSTOM, label: "Custom…" }]}
        value={custom ? CUSTOM : value}
        onChange={(e) => {
          const next = e.target.value;
          if (next === CUSTOM) {
            setPicked(true);
            onChange("");
            requestAnimationFrame(() => document.getElementById(`${id}-custom`)?.focus());
          } else {
            setPicked(false);
            onChange(next);
          }
        }}
      />
      {custom && (
        <TextField
          id={`${id}-custom`}
          label={`Custom ${label.toLowerCase()}`}
          hideLabel
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? `Type a ${label.toLowerCase()}`}
          autoComplete="off"
        />
      )}
    </div>
  );
}
