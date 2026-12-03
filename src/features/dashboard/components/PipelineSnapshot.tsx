import { ProgressBar } from "@/components/ui/ProgressBar";
import { routes } from "@/config/routes";
import { formatCurrency } from "@/utils/format/currency";
import type { DashboardData } from "../types";
import { Panel } from "@/components/ui/Panel";
import styles from "./PipelineSnapshot.module.scss";

export function PipelineSnapshot({ pipeline }: { pipeline: DashboardData["pipeline"] }) {
  const max = Math.max(...pipeline.stages.map((stage) => stage.value));
  return (
    <Panel
      title="Sales pipeline"
      subtitle={`${pipeline.name} · ${pipeline.openDeals} open deals`}
      action={{ label: "Open →", href: routes.admin.pipeline }}
      delay={3}
      footer={
        <>
          <span>Lead → client conversion</span>
          <span className={styles.conversion}>{pipeline.conversion}</span>
        </>
      }
    >
      <ul className={styles.stages}>
        {pipeline.stages.map((stage, i) => (
          <li key={stage.name} className={styles.stage}>
            <div className={styles.row}>
              <span className={styles.name}>
                {stage.name}
                <span className={styles.count}>{stage.count}</span>
              </span>
              <span className={styles.value}>{formatCurrency(stage.value)}</span>
            </div>
            <ProgressBar
              size="sm"
              value={(stage.value / max) * 100}
              delayMs={350 + i * 100}
              color={
                stage.isWon
                  ? "var(--tone-success-solid)"
                  : `color-mix(in srgb, var(--color-primary) ${100 - i * 16}%, #e2e8f0)`
              }
            />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
