import { cx } from "@/utils/cx";
import styles from "./SegmentedControl.module.scss";

type Option<T extends string> = { value: T; label: string };

type SegmentedControlProps<T extends string> = {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  /** glass: floating toolbar. muted: inset inside a card. */
  variant?: "glass" | "muted";
  size?: "sm" | "md" | "lg";
  /** Stretch segments to fill the width. */
  fill?: boolean;
  className?: string;
};

/** A row of toggle buttons where exactly one is pressed. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  variant = "glass",
  size = "md",
  fill = false,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div role="group" aria-label={ariaLabel} className={cx(styles.group, styles[variant], className)}>
      {options.map((option) => {
        const on = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(option.value)}
            className={cx(styles.segment, styles[size], fill && styles.fill, on && styles.on)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
