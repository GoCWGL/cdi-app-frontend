import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import type { QuickAction } from "../types";
import styles from "./QuickActions.module.scss";

export function QuickActions({ actions }: { actions: QuickAction[] }) {
  return (
    <Card as="section" padding="none" className={`${styles.bar} u-rise u-delay-5`}>
      <h2 className={styles.title}>Quick actions</h2>
      {actions.map((action) => (
        <button key={action.label} type="button" className={`${styles.action} u-press`}>
          <Icon name={action.icon} size={16} strokeWidth={2} className={styles.icon} />
          {action.label}
        </button>
      ))}
    </Card>
  );
}
