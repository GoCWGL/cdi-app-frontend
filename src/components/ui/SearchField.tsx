import type { ChangeEvent } from "react";
import { cx } from "@/utils/cx";
import { Icon } from "./Icon";
import styles from "./SearchField.module.scss";

type SearchFieldProps = {
  id: string;
  /** Visually hidden label. */
  label: string;
  placeholder?: string;
  /** Keyboard hint shown at the end, e.g. "⌘K". */
  shortcut?: string;
  value?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  className?: string;
};

/** Glass search box used in top bars and toolbars. */
export function SearchField({ id, label, placeholder, shortcut, value, onChange, className }: SearchFieldProps) {
  return (
    <div className={cx(styles.field, className)}>
      <Icon name="search" size={16} strokeWidth={2} className={styles.icon} />
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        type="search"
        placeholder={placeholder}
        className={styles.input}
        {...(onChange ? { value, onChange } : {})}
      />
      {shortcut && <kbd className={styles.kbd}>{shortcut}</kbd>}
    </div>
  );
}
