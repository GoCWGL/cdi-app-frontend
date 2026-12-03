import Link from "next/link";
import type { ReactNode } from "react";
import { Card } from "./Card";
import { cx } from "@/utils/cx";
import styles from "./Panel.module.scss";

type PanelProps = {
  title: string;
  subtitle?: string;
  /** A "View all →" style link on the right of the header. */
  action?: { label: string; href: string };
  /** Anything else on the right of the header (overrides action). */
  aside?: ReactNode;
  /** Bar under the body, set off by a divider. */
  footer?: ReactNode;
  /** Drop the body padding so rows can run edge to edge. */
  flush?: boolean;
  /** Entrance animation step (u-delay-1 … u-delay-5). */
  delay?: 1 | 2 | 3 | 4 | 5;
  as?: "section" | "div";
  className?: string;
  children: ReactNode;
};

/** Solid, bordered card with a divided header, body and optional footer. */
export function Panel({
  title,
  subtitle,
  action,
  aside,
  footer,
  flush = false,
  delay = 3,
  as = "section",
  className,
  children,
}: PanelProps) {
  return (
    <Card as={as} padding="none" className={cx(styles.panel, `u-rise u-delay-${delay}`, className)}>
      <header className={styles.head}>
        <div className={styles.titles}>
          <h2 className={styles.title}>{title}</h2>
          {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
        </div>
        {aside ??
          (action && (
            <Link href={action.href} className={styles.action}>
              {action.label}
            </Link>
          ))}
      </header>
      <div className={cx(styles.body, flush && styles.flush)}>{children}</div>
      {footer && <footer className={styles.footer}>{footer}</footer>}
    </Card>
  );
}
