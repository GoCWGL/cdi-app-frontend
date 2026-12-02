import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Timeline } from "@/components/ui/Timeline";
import { formatCurrency } from "@/utils/format/currency";
import type { Deal, Stage } from "../types";
import styles from "./DealDetails.module.scss";

export function DealDetails({ deal, stage }: { deal: Deal; stage: Stage }) {
  const facts = [
    { label: "Amount", value: formatCurrency(deal.value), strong: true },
    { label: "Stage", value: stage.name },
    { label: "Expected close", value: deal.closeDate },
    { label: "Owner", value: deal.owner.name },
  ];

  return (
    <Card as="aside" aria-label="Deal details" className={`${styles.panel} u-slide u-delay-3`}>
      <div className={styles.head}>
        <span className={styles.eyebrow}>Deal</span>
        <h2 className={styles.title}>{deal.name}</h2>
        <span className={styles.contact}>{deal.contact}</span>
      </div>

      <dl className={styles.facts}>
        {facts.map((fact) => (
          <div key={fact.label} className={styles.fact}>
            <dt className={styles.factLabel}>{fact.label}</dt>
            <dd className={fact.strong ? styles.factStrong : styles.factValue}>{fact.value}</dd>
          </div>
        ))}
      </dl>

      <div className={styles.probability}>
        <div className={styles.probabilityRow}>
          <span className={styles.muted}>Win probability</span>
          <span className={styles.factValue}>{stage.probability}%</span>
        </div>
        <ProgressBar value={stage.probability} delayMs={500} />
      </div>

      <div className={styles.actions}>
        <Button variant="primary" className={styles.grow}>
          Move to next stage
        </Button>
        <Button variant="outline" className={styles.grow}>
          Log activity
        </Button>
      </div>

      <div className={styles.activity}>
        <h3 className={styles.activityTitle}>Activity</h3>
        <Timeline items={deal.activity.map((event) => ({ id: event.id, content: event.what, meta: event.when, tone: event.tone }))} />
      </div>
    </Card>
  );
}
