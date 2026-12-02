import type { ReactNode } from "react";
import { cx } from "@/utils/cx";
import styles from "./PageHeader.module.scss";

type PageHeaderProps = {
  title: string;
  description?: string;
  /** Small line above the title, e.g. a date. */
  eyebrow?: string;
  /** Breadcrumb trail, e.g. ["CRM", "Contacts"]. */
  breadcrumb?: readonly string[];
  actions?: ReactNode;
  size?: "md" | "lg";
  className?: string;
};

export function PageHeader({ title, description, eyebrow, breadcrumb, actions, size = "md", className }: PageHeaderProps) {
  return (
    <section className={cx(styles.header, "u-rise u-delay-1", className)}>
      <div className={styles.text}>
        {breadcrumb && (
          <nav aria-label="Breadcrumb" className={styles.eyebrow}>
            {breadcrumb.join(" / ")}
          </nav>
        )}
        {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
        <h1 className={cx(styles.title, styles[size])}>{title}</h1>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </section>
  );
}
