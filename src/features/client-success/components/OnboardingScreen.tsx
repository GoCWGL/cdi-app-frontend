import { PageHeader } from "@/components/layout/PageHeader";
import { SplitLayout } from "@/components/layout/SplitLayout";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { KpiGrid } from "@/components/ui/KpiGrid";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Timeline } from "@/components/ui/Timeline";
import { avatarTone, type Tone } from "@/components/ui/tone";
import { routes } from "@/config/routes";
import { cx } from "@/utils/cx";
import { getOnboarding } from "../api/get-client-success";
import type { OnboardingHealth } from "../types";
import styles from "./OnboardingScreen.module.scss";

const healthTone: Record<OnboardingHealth, Tone> = { "On track": "success", "At risk": "warning", Stalled: "danger" };
const healthColor: Record<OnboardingHealth, string> = {
  "On track": "var(--color-primary)",
  "At risk": "var(--tone-warning-solid)",
  Stalled: "var(--tone-danger-solid)",
};

/** New clients moving through the onboarding checklist, plus the default template. */
export async function OnboardingScreen() {
  const data = await getOnboarding();

  return (
    <>
      <PageHeader
        breadcrumb={["Clients", "Onboarding"]}
        title="Onboarding"
        description="Set up each new practice for community outreach: goals, referral partners, marketing assets and events, then hand off leads in their portal."
        actions={
          <>
            <Button variant="glass" icon="edit">
              Edit template
            </Button>
            <Button href={routes.admin.clientProgress + "?import=1"} variant="primary" icon="upload" raised>
              Import leads
            </Button>
          </>
        }
      />

      <KpiGrid items={data.kpis} />

      <SplitLayout
        aside={
          <>
            <Card className="u-slide u-delay-3">
              <CardHeader title="Launch checklist" subtitle="Applied to every new practice" />
              <ol className={styles.template}>
                {data.template.map((step) => (
                  <li key={step.label} className={styles.templateStep}>
                    <IconTile icon={step.icon} tone="primary" size="sm" />
                    <span className={styles.templateText}>
                      <span className={styles.templateLabel}>{step.label}</span>
                      <span className={styles.templateDetail}>{step.detail}</span>
                    </span>
                    <span className={styles.templateDay}>{step.day}</span>
                  </li>
                ))}
              </ol>
            </Card>
            <Card className="u-slide u-delay-4">
              <CardHeader title="Recent activity" />
              <div className={styles.timeline}>
                <Timeline
                  items={data.activity.map((event) => ({
                    id: event.id,
                    tone: event.tone,
                    meta: event.when,
                    content: (
                      <>
                        <strong>{event.who}</strong> {event.what}
                      </>
                    ),
                  }))}
                />
              </div>
            </Card>
          </>
        }
      >
        {data.clients.map((client, i) => {
          const done = client.steps.filter((s) => s.done).length;
          const pct = Math.round((done / client.steps.length) * 100);
          return (
            <Card as="article" key={client.clientId} lift delayMs={260 + i * 90} className={styles.client}>
              <div className={styles.clientHead}>
                <Avatar name={client.practice} tone={avatarTone(i + 2)} size="lg" />
                <div className={styles.identity}>
                  <h2 className={styles.name}>{client.practice}</h2>
                  <span className={styles.sub}>
                    {client.specialty} · {client.contact} · {client.territory}
                  </span>
                </div>
                <Badge tone={healthTone[client.health]}>{client.health}</Badge>
              </div>

              <div className={styles.progressRow}>
                <ProgressBar value={pct} color={healthColor[client.health]} delayMs={400 + i * 90} />
                <span className={styles.pct}>
                  {done}/{client.steps.length} steps
                </span>
              </div>

              <ol className={styles.steps} aria-label={`${client.practice} checklist`}>
                {client.steps.map((step, s) => {
                  const current = !step.done && s === done;
                  return (
                    <li key={step.label} className={cx(styles.step, step.done && styles.stepDone, current && styles.stepCurrent)}>
                      <span className={styles.stepMark}>{step.done ? <Icon name="check" size={12} strokeWidth={3} /> : s + 1}</span>
                      {step.label}
                      <span className="sr-only">{step.done ? " (done)" : current ? " (current)" : ""}</span>
                    </li>
                  );
                })}
              </ol>

              <div className={styles.foot}>
                <span className={styles.next}>
                  <Icon name="arrowRight" size={14} strokeWidth={2.2} />
                  {client.nextStep}
                </span>
                <span className={styles.meta}>
                  Outreach manager <strong>{client.owner}</strong> · Started {client.startedOn} · Launch by <strong>{client.launchBy}</strong>
                </span>
                <span className={styles.actions}>
                  <Button size="sm" icon="eye" href={routes.admin.clientPortal(client.clientId).dashboard}>
                    Portal
                  </Button>
                  <Button size="sm" variant="primary" icon="upload" href={`${routes.admin.clientProgress}?import=${encodeURIComponent(client.clientId)}`}>
                    Import leads
                  </Button>
                </span>
              </div>
            </Card>
          );
        })}
      </SplitLayout>
    </>
  );
}
