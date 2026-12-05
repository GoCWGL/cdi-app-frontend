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
import { avatarTone, type Tone } from "@/components/ui/tone";
import { routes } from "@/config/routes";
import { getForms } from "../api/get-operations";
import type { FormStatus } from "../types";
import styles from "./FormsScreen.module.scss";

const statusTone: Record<FormStatus, Tone> = { Live: "success", Draft: "neutral", Paused: "warning" };
const purposeTone: Record<string, Tone> = { "Lead capture": "primary", Onboarding: "teal", Event: "violet", Survey: "info" };

/** Lead capture, intake and survey forms with their conversion. */
export async function FormsScreen() {
  const data = await getForms();

  return (
    <>
      <PageHeader
        breadcrumb={["Marketing", "Website", "Forms"]}
        title="Forms"
        description="Capture leads, collect intake details and ask for feedback. Every submission lands in Contacts."
        actions={
          <>
            <Button variant="glass" icon="layers">
              Templates
            </Button>
            <Button variant="primary" icon="plus" raised>
              New form
            </Button>
          </>
        }
      />

      <KpiGrid items={data.kpis} />

      <SplitLayout
        aside={
          <Card className="u-slide u-delay-3">
            <CardHeader title="Latest submissions" action={{ label: "Open Contacts →", href: routes.admin.contacts }} />
            <ul className={styles.subs}>
              {data.submissions.map((s, i) => (
                <li key={s.id} className={styles.sub}>
                  <Avatar name={s.who} tone={avatarTone(i)} size="md" />
                  <span className={styles.subText}>
                    <span className={styles.subWho}>{s.who}</span>
                    <span className={styles.subForm}>{s.form}</span>
                  </span>
                  <span className={styles.subWhen}>{s.when}</span>
                </li>
              ))}
            </ul>
          </Card>
        }
      >
        <div className={styles.grid}>
          {data.forms.map((form, i) => {
            const rate = form.views ? (form.submissions / form.views) * 100 : 0;
            return (
              <Card as="article" key={form.id} lift delayMs={240 + i * 60} className={styles.form}>
                <div className={styles.formHead}>
                  <IconTile icon="clipboard" tone={purposeTone[form.purpose] ?? "neutral"} />
                  <Badge tone={statusTone[form.status]} size="sm">
                    {form.status}
                  </Badge>
                </div>
                <div className={styles.titles}>
                  <h2 className={styles.name}>{form.name}</h2>
                  <span className={styles.purpose}>
                    {form.purpose} · <Icon name="link" size={12} strokeWidth={2} /> {form.placedOn}
                  </span>
                </div>
                <dl className={styles.stats}>
                  <div>
                    <dt>Views</dt>
                    <dd>{form.views.toLocaleString("en-US")}</dd>
                  </div>
                  <div>
                    <dt>Submissions</dt>
                    <dd>{form.submissions}</dd>
                  </div>
                  <div>
                    <dt>Conversion</dt>
                    <dd>{form.views ? `${rate.toFixed(1)}%` : "—"}</dd>
                  </div>
                </dl>
                <ProgressBar value={Math.min(rate * 2, 100)} size="sm" delayMs={400 + i * 60} />
                <span className={styles.last}>Last submission {form.lastSubmission}</span>
              </Card>
            );
          })}
        </div>
      </SplitLayout>
    </>
  );
}
