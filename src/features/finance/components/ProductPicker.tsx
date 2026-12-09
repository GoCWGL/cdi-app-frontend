"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import { routes } from "@/config/routes";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { cx } from "@/utils/cx";
import { formatCurrency } from "@/utils/format/currency";
import type { Product } from "../types";
import styles from "./ProductPicker.module.scss";

type ProductPickerProps = {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  products: Product[];
  value: string;
  onChange: (productId: string) => void;
};

/**
 * Select for one product or package: the trigger shows the chosen product
 * (icon, type, price) and opens a searchable list grouped by type. Drawn inside
 * its own box rather than a portal, so it stays above the popup it lives in.
 */
export function ProductPicker({
  id,
  label,
  required,
  hint,
  products,
  value,
  onChange,
}: ProductPickerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);

  const selected = products.find((p) => p.id === value);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      products.filter(
        (p) =>
          !q ||
          `${p.name} ${p.kind} ${p.description} ${p.billing}`
            .toLowerCase()
            .includes(q),
      ),
    [products, q],
  );
  // Grouped by type, in the order types first appear; `flat` is the keyboard order.
  const groups = useMemo(() => {
    const map = new Map<string, Product[]>();
    for (const p of filtered)
      map.set(String(p.kind), [...(map.get(String(p.kind)) ?? []), p]);
    return [...map];
  }, [filtered]);
  const flat = groups.flatMap(([, items]) => items);

  const show = () => {
    setQuery("");
    setHighlight(
      Math.max(
        0,
        products.findIndex((p) => p.id === value),
      ),
    );
    setOpen(true);
  };
  const hide = (refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };
  const choose = (product: Product | undefined) => {
    if (product) onChange(product.id);
    hide();
  };

  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${highlight}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [open, highlight]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) hide(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  const onTriggerKey = (e: KeyboardEvent) => {
    if (!open && ["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      show();
    }
  };

  const onSearchKey = (e: KeyboardEvent) => {
    const last = flat.length - 1;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, last));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(flat[highlight]);
    } else if (e.key === "Escape") {
      // Close only the list, not the popup around it.
      e.preventDefault();
      e.stopPropagation();
      hide();
    } else if (e.key === "Tab") {
      hide(false);
    }
  };

  return (
    <div ref={rootRef} className={styles.root}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {required && (
          <span className={styles.required} aria-hidden="true">
            *
          </span>
        )}
      </label>

      <div className={styles.anchor}>
        <button
          ref={triggerRef}
          id={id}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? `${id}-list` : undefined}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={cx(
            styles.trigger,
            open && styles.open,
            selected && styles.filled,
          )}
          onClick={() => (open ? hide() : show())}
          onKeyDown={onTriggerKey}
        >
          {selected ? (
            <>
              <IconTile
                icon={selected.icon}
                tone={selected.tone}
                size="md"
                variant="solid"
              />
              <span className={styles.triggerText}>
                <span className={styles.triggerName}>{selected.name}</span>
                <span className={styles.triggerMeta}>
                  <span className={styles.kind}>{selected.kind}</span>
                  <span className={styles.dot} aria-hidden="true" />
                  {selected.billing}
                </span>
              </span>
              <span className={styles.triggerPrice}>
                {formatCurrency(selected.price)}
              </span>
            </>
          ) : (
            <>
              <span className={styles.placeholderIcon} aria-hidden="true">
                <Icon name="layers" size={16} strokeWidth={2} />
              </span>
              <span className={styles.placeholder}>
                Choose a product or package
              </span>
            </>
          )}
          <Icon
            name="chevronDown"
            size={16}
            strokeWidth={2.2}
            className={styles.chevron}
          />
        </button>

        {open && (
          <div className={styles.menu}>
            <div className={styles.search}>
              <Icon name="search" size={15} strokeWidth={2} />
              <input
                ref={searchRef}
                type="text"
                role="combobox"
                aria-label="Search products and packages"
                aria-expanded="true"
                aria-controls={`${id}-list`}
                aria-activedescendant={
                  flat[highlight] ? `${id}-opt-${highlight}` : undefined
                }
                placeholder="Search products and packages"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setHighlight(0);
                }}
                onKeyDown={onSearchKey}
                autoComplete="off"
              />
              <kbd className={styles.kbd}>Esc</kbd>
            </div>

            <div
              ref={listRef}
              id={`${id}-list`}
              role="listbox"
              aria-label={label}
              className={styles.list}
            >
              {flat.length === 0 && (
                <p className={styles.none}>No products match “{query}”.</p>
              )}
              {groups.map(([kind, items]) => (
                <div
                  key={kind}
                  role="group"
                  aria-label={kind}
                  className={styles.group}
                >
                  <p className={styles.groupLabel} aria-hidden="true">
                    {kind}
                  </p>
                  {items.map((p) => {
                    const index = flat.indexOf(p);
                    const isSelected = p.id === value;
                    return (
                      <div
                        key={p.id}
                        id={`${id}-opt-${index}`}
                        role="option"
                        aria-selected={isSelected}
                        data-index={index}
                        className={cx(
                          styles.option,
                          index === highlight && styles.highlight,
                          isSelected && styles.selected,
                        )}
                        onPointerEnter={() => setHighlight(index)}
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={() => choose(p)}
                      >
                        <IconTile
                          icon={p.icon}
                          tone={p.tone}
                          size="sm"
                          variant={isSelected ? "solid" : "soft"}
                        />
                        <span className={styles.optionText}>
                          <span className={styles.optionName}>{p.name}</span>
                          {p.description && (
                            <span className={styles.optionDesc}>
                              {p.description}
                            </span>
                          )}
                        </span>
                        <span className={styles.optionPrice}>
                          {formatCurrency(p.price)}
                          <span className={styles.optionBilling}>
                            {p.billing}
                          </span>
                        </span>
                        <span className={styles.check} aria-hidden="true">
                          {isSelected && (
                            <Icon name="check" size={14} strokeWidth={2.6} />
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className={styles.menuFoot}>
              <span>
                {products.length} active{" "}
                {products.length === 1 ? "product" : "products"}
              </span>
              <Link href={routes.admin.products} className={styles.manage}>
                Manage products{" "}
                <Icon name="arrowRight" size={12} strokeWidth={2.2} />
              </Link>
            </div>
          </div>
        )}
      </div>

      {hint && (
        <span id={`${id}-hint`} className={styles.hint}>
          {hint}
        </span>
      )}
    </div>
  );
}
