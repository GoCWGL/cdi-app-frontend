"use client";

import { Fragment } from "react";
import type { IconName } from "@/assets/icons/paths";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Switch } from "@/components/ui/Switch";
import { toneClass, type Tone } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import type { Automation, AutomationAction, PickOption } from "../types";
import { actionMeta } from "./AutomationBuilderModal";
import styles from "./WorkflowList.module.scss";

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

function Step({ icon, tone, label, trigger }: { icon: IconName; tone: Tone; label: string; trigger?: boolean }) {
  return (
    <span className={cx(styles.step, trigger && styles.trigger, toneClass(tone))}>
      <Icon name={icon} size={14} strokeWidth={2.2} />
      {trigger && <span className={styles.when}>When</span>}
      {label}
    </span>
  );
}

function stepLabel(a: AutomationAction, staff: Record<string, string>) {
  const who = a.userId ? staff[a.userId] : undefined;
  if (a.kind === "add_tag") return `Tag “${a.text}”`;
  if (a.kind === "create_task") return `Task “${a.text}”${who ? ` for ${who}` : ""}${a.days ? ` · due in ${a.days}d` : " · due today"}`;
  return `Notify ${who ?? "a former teammate"}`;
}

type Props = {
  automations: Automation[];
  staff: PickOption[];
  busy: boolean;
  onToggle: (automation: Automation, active: boolean) => void;
  onEdit: (automation: Automation) => void;
};

/** Workflow cards: the trigger and its steps, with an on/off switch and Edit. */
export function WorkflowList({ automations, staff, busy, onToggle, onEdit }: Props) {
  const names = Object.fromEntries(staff.map((s) => [s.id, s.name]));
  return (
    <>
      {automations.map((a, i) => {
        const formLabel = a.formId === null ? "any form is submitted" : a.formName === "Deleted form" ? "a deleted form is submitted" : `“${a.formName}” is submitted`;
        return (
          <Card as="article" key={a.id} lift delayMs={240 + i * 70} className={cx(styles.card, !a.active && styles.off)}>
            <div className={styles.head}>
              <div className={styles.titles}>
                <h2 className={styles.name}>
                  {a.name}
                  <Badge tone={a.active ? "success" : "neutral"} size="sm">
                    {a.active ? "Active" : "Paused"}
                  </Badge>
                </h2>
                {a.description && <p className={styles.description}>{a.description}</p>}
              </div>
              <Button variant="glass" size="sm" icon="edit" onClick={() => onEdit(a)}>
                Edit
              </Button>
              <Switch checked={a.active} onChange={(v) => !busy && onToggle(a, v)} label={`${a.active ? "Pause" : "Activate"} ${a.name}`} />
            </div>

            <div className={styles.flow} aria-label="Workflow steps">
              <Step icon="clipboard" tone={a.formName === "Deleted form" ? "danger" : "primary"} label={formLabel} trigger />
              {a.actions.map((s, j) => (
                <Fragment key={j}>
                  <Icon name="arrowRight" size={14} strokeWidth={2} className={styles.arrow} />
                  <Step icon={actionMeta[s.kind].icon} tone={actionMeta[s.kind].tone} label={stepLabel(s, names)} />
                </Fragment>
              ))}
            </div>

            <dl className={styles.stats}>
              <div>
                <dt>Times run</dt>
                <dd>{a.runs.toLocaleString("en-US")}</dd>
              </div>
              <div>
                <dt>Steps</dt>
                <dd>{a.actions.length}</dd>
              </div>
              <div>
                <dt>Last run</dt>
                <dd>{a.lastRunAt ? shortDate.format(new Date(a.lastRunAt)) : "Not yet"}</dd>
              </div>
            </dl>
          </Card>
        );
      })}
    </>
  );
}
