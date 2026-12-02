import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/utils/cx";
import styles from "./CardHeader.module.scss";

type CardHeaderProps = {
  title: string;
  subtitle?: string;
  /** A "See all →" style link on the right. */
  action?: { label: string; href: string };
  /** Anything else on the right (overrides action). */
  aside?: ReactNode;
  /** Heading level; defaults to h2. */
  as?: "h2" | "h3";
  className?: string;
};

export function CardHeader({ title, subtitle, action, aside, as: Heading = "h2", className }: CardHeaderProps) {
  return (
    <div className={cx(styles.header, className)}>
      <div className={styles.titles}>
        <Heading className={styles.title}>{title}</Heading>
        {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
      </div>
      {aside ??
        (action && (
          <Link href={action.href} className={styles.action}>
            {action.label}
          </Link>
        ))}
    </div>
  );
}
