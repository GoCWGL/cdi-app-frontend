import type { ChangeEvent, ReactNode } from "react";
import { cx } from "@/utils/cx";
import styles from "./Field.module.scss";

type BaseProps = {
  id: string;
  label: string;
  hideLabel?: boolean;
  /** compact: small muted label used in filter bars. */
  labelStyle?: "default" | "compact";
  className?: string;
};

function FieldShell({ id, label, hideLabel, labelStyle = "default", className, children }: BaseProps & { children: ReactNode }) {
  return (
    <div className={cx(styles.shell, className)}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : cx(styles.label, styles[labelStyle])}>
        {label}
      </label>
      {children}
    </div>
  );
}

type TextFieldProps = BaseProps & {
  type?: "text" | "email" | "tel" | "password" | "search" | "url";
  placeholder?: string;
  defaultValue?: string;
  value?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  autoComplete?: string;
};

export function TextField({ type = "text", placeholder, defaultValue, value, onChange, autoComplete, ...shell }: TextFieldProps) {
  return (
    <FieldShell {...shell}>
      <input
        id={shell.id}
        type={type}
        className={styles.control}
        placeholder={placeholder}
        autoComplete={autoComplete}
        {...(onChange ? { value, onChange } : { defaultValue })}
      />
    </FieldShell>
  );
}

export type SelectOption = string | { value: string; label: string };

type SelectFieldProps = BaseProps & {
  options: readonly SelectOption[];
  defaultValue?: string;
  value?: string;
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void;
  controlClassName?: string;
};

export function SelectField({ options, defaultValue, value, onChange, controlClassName, ...shell }: SelectFieldProps) {
  return (
    <FieldShell {...shell}>
      <select
        id={shell.id}
        className={cx(styles.control, styles.select, controlClassName)}
        {...(onChange ? { value, onChange } : { defaultValue })}
      >
        {options.map((option) => {
          const { value, label } = typeof option === "string" ? { value: option, label: option } : option;
          return (
            <option key={value} value={value}>
              {label}
            </option>
          );
        })}
      </select>
    </FieldShell>
  );
}
