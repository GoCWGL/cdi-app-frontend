"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cx } from "@/utils/cx";
import { Icon } from "./Icon";
import styles from "./Modal.module.scss";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  /** Optional element shown left of the title, e.g. an icon tile. */
  icon?: ReactNode;
  size?: "sm" | "md" | "lg" | "wide" | "xl";
  /**
   * Action bar pinned to the bottom while the body scrolls. Submit buttons
   * here reach a form in the body through their `form` attribute.
   */
  footer?: ReactNode;
  children: ReactNode;
};

/**
 * Popup dialog on the native <dialog>: it traps focus, closes on Escape and
 * on a click on the backdrop, and returns focus to the button that opened it.
 */
export function Modal({ open, onClose, title, description, icon, size = "md", footer, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  // Set while the effect's cleanup closes the dialog, so that close isn't reported as the user's.
  const quiet = useRef(false);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    // A page Next keeps mounted but hidden after navigating away must not leave
    // its dialog open in the top layer, where it would block the new page.
    return () => {
      if (!dialog.open) return;
      quiet.current = true;
      dialog.close();
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={cx(styles.dialog, styles[size])}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-desc` : undefined}
      onClose={() => {
        if (quiet.current) quiet.current = false;
        else onClose();
      }}
      onCancel={(e) => (e.preventDefault(), onClose())}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {open && (
        <>
          <header className={styles.head}>
            {icon}
            <div className={styles.headText}>
              <h2 id={`${id}-title`} className={styles.title}>
                {title}
              </h2>
              {description && (
                <p id={`${id}-desc`} className={styles.sub}>
                  {description}
                </p>
              )}
            </div>
            <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
              <Icon name="close" size={16} strokeWidth={2} />
            </button>
          </header>
          <div className={styles.content}>{children}</div>
          {footer && <footer className={styles.footer}>{footer}</footer>}
        </>
      )}
    </dialog>
  );
}
