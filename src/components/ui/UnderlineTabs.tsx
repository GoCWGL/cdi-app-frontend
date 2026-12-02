import type { ReactNode } from "react";
import { cx } from "@/utils/cx";
import styles from "./UnderlineTabs.module.scss";

export type UnderlineTab<T extends string> = {
  value: T;
  label: string;
  count?: string | number;
  /** muted: grey counter. primary: filled brand counter (e.g. unread). */
  countStyle?: "muted" | "primary";
};

type UnderlineTabsProps<T extends string> = {
  tabs: readonly UnderlineTab<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  /** Extra controls after the tabs, e.g. "+ Save view". */
  trailing?: ReactNode;
  className?: string;
};

export function UnderlineTabs<T extends string>({
  tabs,
  value,
  onChange,
  ariaLabel,
  trailing,
  className,
}: UnderlineTabsProps<T>) {
  return (
    <div role="tablist" aria-label={ariaLabel} className={cx(styles.list, className)}>
      {tabs.map((tab) => {
        const on = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(tab.value)}
            className={cx(styles.tab, on && styles.on)}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className={cx(styles.count, tab.countStyle === "primary" && styles.countPrimary)}>
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
      {trailing}
    </div>
  );
}
