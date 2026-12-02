"use client";

import { Fragment, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Switch } from "@/components/ui/Switch";
import { toneClass } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import type { Automation, FlowStep } from "../types";
import styles from "./WorkflowList.module.scss";

function Step({ step, trigger }: { step: FlowStep; trigger?: boolean }) {
  return (
    <span className={cx(styles.step, trigger && styles.trigger, toneClass(step.tone))}>
      <Icon name={step.icon} size={14} strokeWidth={2.2} />
      {trigger && <span className={styles.when}>When</span>}
      {step.label}
    </span>
  );
}

/** Workflow cards with their step chain; the on/off switch is local until the API exists. */
export function WorkflowList({ automations }: { automations: Automation[] }) {
  const [active, setActive] = useState(() => Object.fromEntries(automations.map((a) => [a.id, a.active])));

  return (
    <>
      {automations.map((a, i) => {
        const on = !!active[a.id];
        return (
          <Card as="article" key={a.id} lift delayMs={240 + i * 70} className={cx(styles.card, !on && styles.off)}>
            <div className={styles.head}>
              <div className={styles.titles}>
                <h2 className={styles.name}>
                  {a.name}
                  <Badge tone={on ? "success" : "neutral"} size="sm">
                    {on ? "Active" : "Paused"}
                  </Badge>
                </h2>
                <p className={styles.description}>{a.description}</p>
              </div>
              <Switch checked={on} onChange={(v) => setActive((prev) => ({ ...prev, [a.id]: v }))} label={`${on ? "Pause" : "Activate"} ${a.name}`} />
            </div>

            <div className={styles.flow} aria-label="Workflow steps">
              <Step step={a.trigger} trigger />
              {a.steps.map((s) => (
                <Fragment key={s.label}>
                  <Icon name="arrowRight" size={14} strokeWidth={2} className={styles.arrow} />
                  <Step step={s} />
                </Fragment>
              ))}
            </div>

            <dl className={styles.stats}>
              <div>
                <dt>Enrolled</dt>
                <dd>{a.enrolled}</dd>
              </div>
              <div>
                <dt>Completed</dt>
                <dd>{a.completed}</dd>
              </div>
              <div>
                <dt>Last run</dt>
                <dd>{a.lastRun}</dd>
              </div>
            </dl>
          </Card>
        );
      })}
    </>
  );
}
