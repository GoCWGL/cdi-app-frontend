import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { routes } from "@/config/routes";
import { formatCurrency } from "@/utils/format/currency";
import type { DashboardData } from "../types";
import styles from "./PipelineSnapshot.module.scss";

export function PipelineSnapshot({ pipeline }: { pipeline: DashboardData["pipeline"] }) {
  const max = Math.max(...pipeline.stages.map((stage) => stage.value));
  return (
    <Card lift className={`${styles.card} u-rise u-delay-3`}>
      <CardHeader
        title="Sales pipeline"
        subtitle={`${pipeline.name} · ${pipeline.openDeals} open deals`}
        action={{ label: "Open →", href: routes.admin.pipeline }}
      />
      <ul className={styles.stages}>
        {pipeline.stages.map((stage, i) => (
          <li key={stage.name} className={styles.stage}>
            <div className={styles.row}>
              <span className={styles.name}>
                {stage.name} <span className={styles.count}>· {stage.count}</span>
              </span>
              <span className={styles.value}>{formatCurrency(stage.value)}</span>
            </div>
            <ProgressBar
              value={(stage.value / max) * 100}
              delayMs={350 + i * 100}
              color={
                stage.isWon
                  ? "var(--tone-success-solid)"
                  : `color-mix(in srgb, var(--color-primary) ${100 - i * 15}%, white)`
              }
            />
          </li>
        ))}
      </ul>
      <div className={styles.footer}>
        <span className={styles.footerLabel}>Lead → client conversion</span>
        <span className={styles.value}>{pipeline.conversion}</span>
      </div>
    </Card>
  );
}
