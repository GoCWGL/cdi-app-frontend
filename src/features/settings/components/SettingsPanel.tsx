import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import styles from "./SettingsWorkspace.module.scss";

type SettingsPanelProps = { title: string; description: string; action?: ReactNode; children: ReactNode };

/** One settings section: a card with a title, a short description and an optional header action. */
export function SettingsPanel({ title, description, action, children }: SettingsPanelProps) {
  return (
    <Card as="section" padding="lg" className={`${styles.panel} u-slide`}>
      <div className={styles.panelHead}>
        <div className={styles.panelTitles}>
          <h2 className={styles.panelTitle}>{title}</h2>
          <span className={styles.panelDescription}>{description}</span>
        </div>
        {action}
      </div>
      {children}
    </Card>
  );
}
