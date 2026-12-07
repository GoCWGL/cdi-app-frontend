"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dropdown } from "@/components/ui/Dropdown";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { SearchField } from "@/components/ui/SearchField";
import { Table } from "@/components/ui/Table";
import type { Tone } from "@/components/ui/tone";
import { routes } from "@/config/routes";
import type { FormSubmissionsData } from "../api/get-form-submissions";
import type { FormStatus } from "../types";
import styles from "./FormSubmissionsTable.module.scss";

const statusTone: Record<FormStatus, Tone> = { Live: "success", Draft: "neutral", Paused: "warning" };
const stamp = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
const when = (iso: string | null) => (iso ? stamp.format(new Date(iso)) : "—");

const csvCell = (value: string) => (/[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

export function FormSubmissionsTable({ forms, rows, initialForm }: FormSubmissionsData & { initialForm: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [formId, setFormId] = useState(initialForm);
  const [query, setQuery] = useState("");
  const form = forms.find((f) => f.id === formId) ?? null;

  const pickForm = (id: string) => {
    setFormId(id);
    // Keep the choice in the address so the filtered list can be bookmarked or shared.
    router.replace(id ? `${pathname}?form=${encodeURIComponent(id)}` : pathname, { scroll: false });
  };

  const ofForm = useMemo(() => (formId ? rows.filter((r) => r.formId === formId) : rows), [rows, formId]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ofForm;
    return ofForm.filter((r) => [r.who, r.email, r.form, ...Object.values(r.answers)].some((v) => v.toLowerCase().includes(q)));
  }, [ofForm, query]);

  // One form: its questions in order, then any a later edit removed. All forms:
  // every form's questions, with labels they share in a single column.
  const columns = useMemo(() => {
    const cols = (form ? [form] : forms).flatMap((f) => f.fields.map((x) => x.label));
    for (const r of ofForm) cols.push(...Object.keys(r.answers));
    return [...new Set(cols)].filter((c) => ofForm.some((r) => r.answers[c]) || form?.fields.some((f) => f.label === c));
  }, [form, forms, ofForm]);

  const counts = useMemo(() => {
    const by: Record<string, number> = {};
    for (const r of rows) by[r.formId] = (by[r.formId] ?? 0) + 1;
    return by;
  }, [rows]);
  const options = [
    { value: "", label: "All forms", count: rows.length },
    ...forms.map((f) => ({ value: f.id, label: f.name, count: counts[f.id] ?? 0 })),
  ];

  const download = () => {
    const head = ["Submitted", "Form", ...columns];
    const lines = [head, ...shown.map((r) => [r.at ?? "", r.form, ...columns.map((c) => r.answers[c] ?? "")])];
    const blob = new Blob([lines.map((l) => l.map(csvCell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(form?.name ?? "all-forms").replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "") || "form"}-submissions.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Link href={routes.admin.forms} className={styles.back}>
        <Icon name="chevronLeft" size={14} strokeWidth={2.2} /> All forms
      </Link>
      <PageHeader
        breadcrumb={["Operations", "Forms", "Submissions"]}
        title="Form submissions"
        description="Everything people sent through your forms. Each person is also added to Contacts."
        actions={
          <Button variant="glass" icon="download" onClick={download} disabled={shown.length === 0}>
            Download CSV
          </Button>
        }
      />

      <Card className={styles.card}>
        <div className={styles.toolbar}>
          <div className={styles.filters}>
            <Dropdown label="Form" icon="clipboard" value={formId} options={options} onChange={pickForm} variant="primary" active={!!formId} />
            {form && (
              <Badge tone={statusTone[form.status]} size="sm">
                {form.status}
              </Badge>
            )}
            <SearchField
              id="submission-search"
              label="Search submissions"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email or answers"
              className={styles.search}
            />
          </div>
          <span className={styles.count}>
            {shown.length === ofForm.length ? `${ofForm.length} shown` : `${shown.length} of ${ofForm.length} shown`}
          </span>
        </div>
        {ofForm.length === 0 ? (
          <EmptyState
            title="No submissions yet"
            description={form ? `When people fill in “${form.name}”, each response shows here.` : "When people fill in your forms, each response shows here."}
          />
        ) : shown.length === 0 ? (
          <EmptyState title="Nothing matches" description="Try another name, email or answer." />
        ) : (
          <Table minWidth={Math.max(720, (form ? 220 : 380) + columns.length * 180)} density="compact">
            <thead>
              <tr>
                <th>Submitted</th>
                <th>Contact</th>
                {!form && <th>Form</th>}
                {columns.map((c) => (
                  <th key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td className={styles.when}>{when(r.at)}</td>
                  <td>
                    <span className={styles.who}>{r.who}</span>
                    {r.email && <span className={styles.email}>{r.email}</span>}
                  </td>
                  {!form && (
                    <td>
                      <button type="button" className={styles.formLink} onClick={() => pickForm(r.formId)}>
                        {r.form}
                      </button>
                    </td>
                  )}
                  {columns.map((c) => (
                    <td key={c} className={styles.answer}>
                      {r.answers[c] || <span className={styles.blank}>—</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </>
  );
}
