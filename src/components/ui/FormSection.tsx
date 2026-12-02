import type { ReactNode } from "react";
import type { IconName } from "@/assets/icons/paths";
import { cx } from "@/utils/cx";
import { Icon } from "./Icon";
import styles from "./FormSection.module.scss";

type FormSectionProps = {
  title: string;
  description?: string;
  icon?: IconName;
  /** Columns the fields lay out in on wide screens. */
  columns?: 1 | 2 | 3;
  children: ReactNode;
};

/**
 * One group of a popup form: heading and helper text on the left, fields on
 * the right. Stacks on narrow screens. Use `FormSection.Wide` for a field
 * that spans every column.
 */
export function FormSection({ title, description, icon, columns = 2, children }: FormSectionProps) {
  return (
    <section className={styles.section}>
      <div className={styles.aside}>
        {icon && (
          <span className={styles.icon} aria-hidden="true">
            <Icon name={icon} size={15} strokeWidth={2} />
          </span>
        )}
        <div className={styles.asideText}>
          <h3 className={styles.title}>{title}</h3>
          {description && <p className={styles.description}>{description}</p>}
        </div>
      </div>
      <div className={cx(styles.fields, styles[`cols${columns}`])}>{children}</div>
    </section>
  );
}

FormSection.Wide = function Wide({ children }: { children: ReactNode }) {
  return <div className={styles.wide}>{children}</div>;
};

type FormFooterProps = {
  /** Error or success message shown above the buttons. */
  status?: { tone: "error" | "success"; content: ReactNode; action?: ReactNode } | null;
  /** Small text on the left of the buttons, e.g. "* Required". */
  note?: ReactNode;
  children: ReactNode;
};

/** Contents of a Modal footer: an optional status line, then the actions. */
export function FormFooter({ status, note, children }: FormFooterProps) {
  return (
    <div className={styles.footer}>
      {status && (
        <div className={cx(styles.status, styles[status.tone])} role={status.tone === "error" ? "alert" : "status"}>
          <Icon name={status.tone === "error" ? "alert" : "checkCircle"} size={16} strokeWidth={2} />
          <span className={styles.statusText}>{status.content}</span>
          {status.action}
        </div>
      )}
      <div className={styles.actions}>
        {note && <span className={styles.note}>{note}</span>}
        <div className={styles.buttons}>{children}</div>
      </div>
    </div>
  );
}
