"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import type { IconName } from "@/assets/icons/paths";
import { cx } from "@/utils/cx";
import { Icon } from "./Icon";
import styles from "./Dropdown.module.scss";

export type DropdownOption = {
  value: string;
  label: string;
  /** Small count shown at the end of the option, e.g. leads in a month. */
  count?: number;
};

type DropdownProps = {
  /** Accessible name; not shown. */
  label: string;
  value: string;
  options: readonly DropdownOption[];
  onChange: (value: string) => void;
  icon?: IconName;
  /** "primary" is the solid dark trigger for the main filter. */
  variant?: "default" | "primary";
  /** Highlights the trigger while a filter is applied. */
  active?: boolean;
  className?: string;
};

type Position = { top: number; left: number; minWidth: number; maxHeight: number };

/**
 * A select-style filter: a button that opens a floating list. Arrow keys,
 * Home/End, Enter and Escape work as in a native select; the list is drawn in
 * a portal so a clipping container can't cut it off.
 */
export function Dropdown({ label, value, options, onChange, icon, variant = "default", active = false, className }: DropdownProps) {
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [position, setPosition] = useState<Position | null>(null);

  const selectedIndex = Math.max(
    options.findIndex((o) => o.value === value),
    0,
  );
  const selected = options[selectedIndex];

  const place = () => {
    const trigger = triggerRef.current?.getBoundingClientRect();
    if (!trigger) return;
    const below = window.innerHeight - trigger.bottom - 16;
    setPosition({ top: trigger.bottom + 6, left: trigger.left, minWidth: trigger.width, maxHeight: Math.min(320, Math.max(160, below)) });
  };

  const show = () => {
    setHighlight(selectedIndex);
    place();
    setOpen(true);
  };
  const hide = (refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };
  const choose = (index: number) => {
    const option = options[index];
    if (option) onChange(option.value);
    hide();
  };

  // Keep the list under the trigger and inside the viewport.
  useLayoutEffect(() => {
    if (!open || !listRef.current || !position) return;
    const width = listRef.current.offsetWidth;
    const maxLeft = window.innerWidth - width - 8;
    if (position.left > maxLeft) setPosition({ ...position, left: Math.max(8, maxLeft) });
  }, [open, position]);

  // Scroll the highlighted option into view.
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${highlight}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, highlight]);

  // Close on a click outside, on scroll (the list is fixed) and on resize.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!triggerRef.current?.contains(target) && !listRef.current?.contains(target)) hide(false);
    };
    const onScroll = (e: Event) => {
      if (!listRef.current?.contains(e.target as Node)) hide(false);
    };
    const onResize = () => hide(false);
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const onKeyDown = (e: KeyboardEvent) => {
    const last = options.length - 1;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    const moves: Record<string, () => number> = {
      ArrowDown: () => Math.min(highlight + 1, last),
      ArrowUp: () => Math.max(highlight - 1, 0),
      Home: () => 0,
      End: () => last,
    };
    if (moves[e.key]) {
      e.preventDefault();
      setHighlight(moves[e.key]());
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(highlight);
    } else if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") e.preventDefault();
      hide(e.key === "Escape");
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-activedescendant={open ? `${id}-${highlight}` : undefined}
        onClick={() => (open ? hide() : show())}
        onKeyDown={onKeyDown}
        className={cx(styles.trigger, styles[variant], active && styles.active, open && styles.open, className)}
      >
        {icon && <Icon name={icon} size={15} strokeWidth={2} className={styles.triggerIcon} />}
        <span className={styles.triggerLabel}>{selected?.label}</span>
        {selected?.count !== undefined && <span className={styles.triggerCount}>{selected.count}</span>}
        <Icon name="chevronDown" size={14} strokeWidth={2.2} className={styles.chevron} />
      </button>

      {open &&
        createPortal(
          <ul
            ref={listRef}
            id={`${id}-list`}
            role="listbox"
            aria-label={label}
            className={styles.menu}
            data-ready={position ? "" : undefined}
            style={position ? ({ top: position.top, left: position.left, minWidth: position.minWidth, maxHeight: position.maxHeight } as CSSProperties) : undefined}
          >
            {options.map((option, i) => {
              const isSelected = i === selectedIndex;
              return (
                <li
                  key={option.value}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={isSelected}
                  data-index={i}
                  className={cx(styles.option, i === highlight && styles.highlight, isSelected && styles.selected)}
                  onPointerEnter={() => setHighlight(i)}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => choose(i)}
                >
                  <span className={styles.check} aria-hidden="true">
                    {isSelected && <Icon name="check" size={14} strokeWidth={2.4} />}
                  </span>
                  <span className={styles.optionLabel}>{option.label}</span>
                  {option.count !== undefined && <span className={styles.optionCount}>{option.count}</span>}
                </li>
              );
            })}
          </ul>,
          document.body,
        )}
    </>
  );
}
