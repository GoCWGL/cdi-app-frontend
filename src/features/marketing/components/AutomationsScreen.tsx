import { PageHeader } from "@/components/layout/PageHeader";
import { SplitLayout } from "@/components/layout/SplitLayout";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { IconTile } from "@/components/ui/IconTile";
import { KpiGrid } from "@/components/ui/KpiGrid";
import { getAutomations } from "../api/get-marketing";
import { WorkflowList } from "./WorkflowList";
import styles from "./AutomationsScreen.module.scss";

/** Trigger → action workflows that run follow-ups automatically. */
export async function AutomationsScreen() {
  const data = await getAutomations();
  return (
    <>
      <PageHeader
        breadcrumb={["Marketing", "Campaigns", "Automations"]}
        title="Automations"
        description="Workflows that follow up, remind and hand off for you. Each one starts with a trigger and runs its steps in order."
        actions={
          <Button variant="primary" icon="plus" raised>
            New automation
          </Button>
        }
      />
      <KpiGrid items={data.kpis} />
      <SplitLayout
        aside={
          <Card className="u-slide u-delay-3">
            <CardHeader title="Start from a template" subtitle="Ready-made workflows" />
            <ul className={styles.templates}>
              {data.templates.map((t) => (
                <li key={t.name}>
                  <button type="button" className={styles.template}>
                    <IconTile icon={t.icon} tone={t.tone} size="sm" />
                    <span className={styles.templateText}>
                      <span className={styles.templateName}>{t.name}</span>
                      <span className={styles.templateSub}>{t.description}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        }
      >
        <WorkflowList automations={data.automations} />
      </SplitLayout>
    </>
  );
}
