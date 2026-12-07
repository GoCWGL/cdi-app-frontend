"use client";

import { useEffect, useState, useTransition } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { KpiGrid, type KpiItem } from "@/components/ui/KpiGrid";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { avatarTone, type Tone } from "@/components/ui/tone";
import { SplitLayout } from "@/components/layout/SplitLayout";
import { routes } from "@/config/routes";
import { createForm, deleteForm, setFormStatus, updateForm } from "../actions/forms";
import type { CrmForm, FormStatus, FormSubmission } from "../types";
import { EmbedCodeModal } from "./EmbedCodeModal";
import { FormBuilderModal } from "./FormBuilderModal";
import styles from "./FormsScreen.module.scss";

const statusTone: Record<FormStatus, Tone> = { Live: "success", Draft: "neutral", Paused: "warning" };
const purposeTone: Record<string, Tone> = { "Lead capture": "primary", Onboarding: "teal", Event: "violet", Survey: "info" };

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const linkHost = (url: string) => {
  try {
    const u = new URL(url);
    return u.host + (u.pathname === "/" ? "" : u.pathname);
  } catch {
    return url;
  }
};
const nameFields = (form: CrmForm) =>
  form.fields
    .filter((f) => f.mapsTo === "first_name" || f.mapsTo === "last_name")
    .map((f) => f.label)
    .join(" + ");

/** The New form button, form cards (edit, embed, publish) and latest submissions. */
export function FormsWorkspace({ kpis, forms, submissions }: { kpis: KpiItem[]; forms: CrmForm[]; submissions: FormSubmission[] }) {
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<CrmForm | null>(null);
  const [embedding, setEmbedding] = useState<CrmForm | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  // Custom fields from every form, offered in the builder's element list.
  const library = forms.flatMap((f) => f.fields.filter((x) => !x.mapsTo));

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [toast]);

  const toggle = (form: CrmForm) =>
    startTransition(async () => {
      const next = form.status === "Live" ? "Paused" : "Live";
      const res = await setFormStatus(form.id, next);
      setToast(res.ok ? (next === "Live" ? `“${form.name}” is live.` : `“${form.name}” is paused.`) : res.error);
    });

  return (
    <>
      <PageHeader
        breadcrumb={["Operations", "Forms"]}
        title="Forms"
        description="Build a form, embed it on any website, and everyone who signs up is added to Contacts."
        actions={
          <Button variant="primary" icon="plus" raised onClick={() => setCreating(true)}>
            New form
          </Button>
        }
      />
      <KpiGrid items={kpis} />

      <SplitLayout
        aside={
          <Card className="u-slide u-delay-3">
            <CardHeader title="Latest submissions" action={{ label: "View all →", href: routes.admin.formSubmissions }} />
            {submissions.length === 0 ? (
              <p className={styles.none}>Submissions show here as people fill in your forms.</p>
            ) : (
              <ul className={styles.subs}>
                {submissions.map((s, i) => (
                  <li key={s.id} className={styles.subItem}>
                    <details>
                      <summary className={styles.sub}>
                        <Avatar name={s.who} tone={avatarTone(i)} size="md" />
                        <span className={styles.subText}>
                          <span className={styles.subWho}>{s.who}</span>
                          <span className={styles.subForm}>{s.form}</span>
                        </span>
                        <span className={styles.subWhen}>{s.when}</span>
                        <Icon name="chevronDown" size={14} strokeWidth={2} className={styles.subChevron} />
                      </summary>
                      <dl className={styles.answers}>
                        {s.answers.map((a) => (
                          <div key={a.label}>
                            <dt>{a.label}</dt>
                            <dd>{a.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </details>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        }
      >
        {forms.length === 0 ? (
          <Card>
            <EmptyState title="No forms yet" description="Create a form, embed it on your website, and every sign-up lands in Contacts." />
          </Card>
        ) : (
          <div className={styles.grid}>
            {forms.map((form, i) => {
              const rate = form.views ? (form.submissions / form.views) * 100 : 0;
              const names = nameFields(form);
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
                      {form.purpose} · {form.fields.length} field{form.fields.length === 1 ? "" : "s"}
                    </span>
                    <span className={styles.after}>
                      <Icon name={form.redirectUrl ? "externalLink" : "message"} size={12} strokeWidth={2} />{" "}
                      {form.redirectUrl ? `Redirects to ${linkHost(form.redirectUrl)}` : "Shows a thank-you message"}
                    </span>
                    <span className={names ? styles.mapsOn : styles.mapsOff}>
                      <Icon name="user" size={12} strokeWidth={2} /> {names ? `Name from ${names}` : "No name field set"}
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
                  <span className={styles.last}>
                    Last submission {form.lastSubmissionAt ? shortDate.format(new Date(form.lastSubmissionAt)) : "none yet"}
                  </span>
                  <div className={styles.actions}>
                    <Button variant="primary" size="sm" icon="link" onClick={() => setEmbedding(form)}>
                      Embed
                    </Button>
                    <Button variant="glass" size="sm" icon="edit" onClick={() => setEditing(form)}>
                      Edit
                    </Button>
                    <Button variant="glass" size="sm" icon="list" href={`${routes.admin.formSubmissions}?form=${encodeURIComponent(form.id)}`}>
                      Submissions
                    </Button>
                    {form.status !== "Draft" || form.fields.length > 0 ? (
                      <Button variant="glass" size="sm" onClick={() => toggle(form)} disabled={pending}>
                        {form.status === "Live" ? "Pause" : "Go live"}
                      </Button>
                    ) : null}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </SplitLayout>

      <FormBuilderModal
        key={creating ? "new-open" : "new"}
        open={creating}
        library={library}
        onClose={() => setCreating(false)}
        onSave={createForm}
        onSaved={(form) => {
          setToast(`“${form.name}” created.`);
          setEmbedding(form);
        }}
      />
      {editing && (
        <FormBuilderModal
          key={editing.id}
          open
          form={editing}
          library={library}
          onClose={() => setEditing(null)}
          onSave={(input) => updateForm(editing.id, input)}
          onSaved={(form) => setToast(`“${form.name}” saved.`)}
          onDelete={async () => {
            const res = await deleteForm(editing.id);
            if (res.ok) setToast(`“${editing.name}” deleted.`);
            return res;
          }}
        />
      )}
      <EmbedCodeModal form={embedding} onClose={() => setEmbedding(null)} />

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
