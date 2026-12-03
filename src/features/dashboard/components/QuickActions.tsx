import { Icon } from "@/components/ui/Icon";
import type { QuickAction } from "../types";
import { Panel } from "@/components/ui/Panel";
import styles from "./QuickActions.module.scss";

export function QuickActions({ actions }: { actions: QuickAction[] }) {
  return (
    <Panel title="Quick actions" subtitle="Shortcuts to everyday tasks" delay={5}>
      <div className={styles.grid}>
        {actions.map((action) => (
          <button key={action.label} type="button" className={`${styles.action} u-press`}>
            <span aria-hidden="true" className={styles.icon}>
              <Icon name={action.icon} size={16} strokeWidth={2} />
            </span>
            <span className={styles.label}>{action.label}</span>
            <Icon name="chevronRight" size={14} strokeWidth={2} className={styles.chevron} />
          </button>
        ))}
      </div>
    </Panel>
  );
}
