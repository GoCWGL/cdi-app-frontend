"use client";

import { useEffect, useState, useTransition } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { SplitLayout } from "@/components/layout/SplitLayout";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { KpiGrid } from "@/components/ui/KpiGrid";
import { createAutomation, deleteAutomation, setAutomationActive, updateAutomation } from "../actions/automations";
import type { Automation, AutomationInput, AutomationsData } from "../types";
import { AutomationBuilderModal } from "./AutomationBuilderModal";
import { WorkflowList } from "./WorkflowList";
import styles from "./AutomationsScreen.module.scss";

/** The New automation button, templates, workflow cards and the builder popup. */
export function AutomationsWorkspace({ kpis, automations, templates, forms, staff }: AutomationsData) {
  // undefined: closed; an object: a new automation starting from those values.
  const [creating, setCreating] = useState<AutomationInput | null | undefined>(undefined);
  const [editing, setEditing] = useState<Automation | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [toast]);

  const toggle = (a: Automation, active: boolean) =>
    startTransition(async () => {
      const res = await setAutomationActive(a.id, active);
      setToast(res.ok ? `“${a.name}” ${active ? "is active" : "is paused"}.` : res.error);
    });

  return (
    <>
      <PageHeader
        breadcrumb={["Operations", "Automations"]}
        title="Automations"
        description="Workflows that follow up for you. Each starts when a form is submitted and runs its steps in order."
        actions={
          <Button variant="primary" icon="plus" raised onClick={() => setCreating(null)}>
            New automation
          </Button>
        }
      />
      <KpiGrid items={kpis} />
      <SplitLayout
        aside={
          <Card className="u-slide u-delay-3">
            <CardHeader title="Start from a template" subtitle="Ready-made workflows" />
            <ul className={styles.templates}>
              {templates.map((t) => (
                <li key={t.name}>
                  <button type="button" className={styles.template} onClick={() => setCreating(t.input)}>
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
        {automations.length === 0 ? (
          <Card>
            <EmptyState
              title="No automations yet"
              description="Create one, or start from a template: tag new leads, add a follow-up task or get notified when someone submits a form."
            />
          </Card>
        ) : (
          <WorkflowList automations={automations} staff={staff} busy={pending} onToggle={toggle} onEdit={setEditing} />
        )}
      </SplitLayout>

      {creating !== undefined && (
        <AutomationBuilderModal
          key={creating ? `t-${creating.name}` : "new"}
          open
          start={creating ?? undefined}
          forms={forms}
          staff={staff}
          onClose={() => setCreating(undefined)}
          onSave={createAutomation}
          onSaved={(a) => setToast(`“${a.name}” created.`)}
        />
      )}
      {editing && (
        <AutomationBuilderModal
          key={editing.id}
          open
          automation={editing}
          forms={forms}
          staff={staff}
          onClose={() => setEditing(null)}
          onSave={(input) => updateAutomation(editing.id, input)}
          onSaved={(a) => setToast(`“${a.name}” saved.`)}
          onDelete={async () => {
            const res = await deleteAutomation(editing.id);
            if (res.ok) setToast(`“${editing.name}” deleted.`);
            return res;
          }}
        />
      )}

      <div className={styles.region} role="status" aria-live="polite">
        {toast && (
          <div className={styles.toast}>
            <span className={styles.toastIcon}>
              <Icon name="check" size={14} strokeWidth={2.6} />
            </span>
            <span className={styles.toastText}>{toast}</span>
          </div>
        )}
      </div>
    </>
  );
}
