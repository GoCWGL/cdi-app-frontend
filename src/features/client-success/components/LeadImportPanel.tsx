"use client";

import { useId, useState, useTransition, type ChangeEvent } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Table } from "@/components/ui/Table";
import { routes } from "@/config/routes";
import { formatLeadAddress } from "@/features/leads/lib/address";
import { monthBucket } from "@/features/leads/lib/lead-month";
import { offices, type LeadImportResult, type LeadImportRow } from "@/features/leads/types";
import { cx } from "@/utils/cx";
import { buildLeadsCsvTemplate, leadsCsvAllowedValues, leadsCsvColumns, parseLeadsCsv, type ParsedLeads } from "../lib/parse-leads-csv";
import styles from "./LeadImportPanel.module.scss";

export type ClientOption = { id: string; name: string };

type LeadImportPanelProps = {
  clients: ClientOption[];
  initialClientId: string;
  onImport: (clientId: string, rows: LeadImportRow[]) => Promise<LeadImportResult>;
  onClose: () => void;
};

const MAX_FILE_BYTES = 2 * 1024 * 1024;
const PREVIEW_ROWS = 6;

function downloadTemplate() {
  const url = URL.createObjectURL(new Blob([buildLeadsCsvTemplate()], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "lead-import-template.csv";
  a.click();
  URL.revokeObjectURL(url);
}

/** Pick a client, load a CSV (file or paste), preview, then import into that client's portal. */
export function LeadImportPanel({ clients, initialClientId, onImport, onClose }: LeadImportPanelProps) {
  const id = useId();
  const [clientId, setClientId] = useState(initialClientId);
  const [mode, setMode] = useState<"file" | "paste">("file");
  const [fileName, setFileName] = useState<string | null>(null);
  const [pasted, setPasted] = useState("");
  const [parsed, setParsed] = useState<ParsedLeads | null>(null);
  const [result, setResult] = useState<LeadImportResult | null>(null);
  const [pending, startTransition] = useTransition();

  const client = clients.find((c) => c.id === clientId);
  const ready = !!client && !!parsed && parsed.rows.length > 0 && !pending;

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setResult(null);
    if (!file) return;
    setFileName(file.name);
    if (file.size > MAX_FILE_BYTES) {
      setParsed({ rows: [], missingName: 0, ignoredColumns: [], error: "That file is over 2 MB. Split it into smaller files." });
      return;
    }
    setParsed(parseLeadsCsv(await file.text()));
  };

  const onPaste = (text: string) => {
    setPasted(text);
    setResult(null);
    setParsed(text.trim() ? parseLeadsCsv(text) : null);
  };

  const submit = () => {
    if (!client || !parsed) return;
    startTransition(async () => {
      const res = await onImport(client.id, parsed.rows);
      setResult(res);
      if (res.ok) {
        setParsed(null);
        setPasted("");
        setFileName(null);
      }
    });
  };

  return (
    <Card as="section" padding="lg" aria-labelledby={`${id}-title`} className={`${styles.panel} u-rise u-delay-2`}>
      <header className={styles.head}>
        <span className={styles.headIcon}>
          <Icon name="upload" size={20} strokeWidth={2} />
        </span>
        <div className={styles.headText}>
          <h2 id={`${id}-title`} className={styles.title}>
            Import leads
          </h2>
          <p className={styles.sub}>Leads from events, referral partners or outreach lists. The client sees them as “New” on their portal Leads page.</p>
        </div>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close import">
          ×
        </button>
      </header>

      <ol className={styles.steps}>
        <li className={styles.step}>
          <span className={cx(styles.num, client && styles.numDone)}>{client ? <Icon name="check" size={12} strokeWidth={3} /> : 1}</span>
          <div className={styles.stepBody}>
            <label htmlFor={`${id}-client`} className={styles.stepTitle}>
              Client
            </label>
            <select id={`${id}-client`} className={styles.select} value={clientId} onChange={(e) => (setClientId(e.target.value), setResult(null))}>
              <option value="">Choose a client…</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </li>

        <li className={styles.step}>
          <span className={cx(styles.num, !!parsed?.rows.length && styles.numDone)}>{parsed?.rows.length ? <Icon name="check" size={12} strokeWidth={3} /> : 2}</span>
          <div className={styles.stepBody}>
            <div className={styles.stepRow}>
              <span className={styles.stepTitle}>Lead list</span>
              <SegmentedControl
                ariaLabel="How to add leads"
                variant="muted"
                size="sm"
                value={mode}
                onChange={setMode}
                options={[
                  { value: "file", label: "Upload CSV" },
                  { value: "paste", label: "Paste" },
                ]}
              />
              <span className={styles.templateSlot}>
                <Button size="sm" icon="download" onClick={downloadTemplate}>
                  Download CSV template
                </Button>
              </span>
            </div>

            {mode === "file" ? (
              <label className={styles.drop}>
                <input type="file" accept=".csv,text/csv,.tsv,text/tab-separated-values" className="sr-only" onChange={onFile} />
                <Icon name="file" size={22} />
                <span className={styles.dropTitle}>{fileName ?? "Choose a CSV file"}</span>
                <span className={styles.dropSub}>
                  Columns: {leadsCsvColumns.map((c) => (c === "Contact / Lead Name" ? `${c} (required)` : c)).join(", ")}
                </span>
              </label>
            ) : (
              <>
                <label htmlFor={`${id}-paste`} className="sr-only">
                  Paste rows with a header line
                </label>
                <textarea
                  id={`${id}-paste`}
                  className={styles.textarea}
                  rows={5}
                  value={pasted}
                  onChange={(e) => onPaste(e.target.value)}
                  placeholder={"Month,Code,Contact / Lead Name,Business Connect,Contact Number,Email,Address,Stage,Source,Notes\nNov 2026,A-101,Jane Doe,In person,(503) 555-0100,jane@example.com,123 Main St,Inquiry,Community event,Met at the health fair"}
                />
              </>
            )}

            {parsed?.error && (
              <p className={styles.error} role="alert">
                <Icon name="alert" size={14} strokeWidth={2} /> {parsed.error}
              </p>
            )}

            <details className={styles.allowed}>
              <summary>Allowed values</summary>
              <dl>
                {leadsCsvAllowedValues.map(({ column, values }) => (
                  <div key={column}>
                    <dt>{column}</dt>
                    <dd>{values.join(", ")}</dd>
                  </div>
                ))}
                <div>
                  <dt>Month</dt>
                  <dd>Like “{monthBucket()}”, “December 2026” or “12/2026”. Left empty, it’s this month.</dd>
                </div>
                <div>
                  <dt>Total</dt>
                  <dd>Not imported. Each month’s total is counted from its leads.</dd>
                </div>
              </dl>
              <p className={styles.allowedNote}>Rows named “Example — …” are the template’s samples and are skipped on import.</p>
            </details>
          </div>
        </li>

        {parsed && parsed.rows.length > 0 && (
          <li className={styles.step}>
            <span className={styles.num}>3</span>
            <div className={styles.stepBody}>
              <div className={styles.stepRow}>
                <span className={styles.stepTitle}>Preview</span>
                <Badge tone="success" size="sm">
                  {parsed.rows.length} ready
                </Badge>
                {parsed.missingName > 0 && (
                  <Badge tone="warning" size="sm">
                    {parsed.missingName} without a name skipped
                  </Badge>
                )}
                {!!parsed.examples && (
                  <Badge tone="info" size="sm">
                    {parsed.examples} example row{parsed.examples === 1 ? "" : "s"} skipped
                  </Badge>
                )}
                {!!parsed.badMonth && (
                  <Badge tone="warning" size="sm">
                    {parsed.badMonth} with an unreadable month skipped
                  </Badge>
                )}
                {parsed.ignoredColumns.length > 0 && <span className={styles.ignored}>Ignored columns: {parsed.ignoredColumns.join(", ")}</span>}
              </div>
              <div className={styles.preview}>
                <Table minWidth={1240} density="compact">
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th>Code</th>
                      <th>Contact / Lead name</th>
                      <th>Business connect</th>
                      <th>Contact number</th>
                      <th>Email</th>
                      <th>Address</th>
                      <th>Stage</th>
                      <th>Source</th>
                      <th>Notes</th>
                      <th>Office</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsed.rows.slice(0, PREVIEW_ROWS).map((row, i) => (
                      <tr key={i}>
                        <td>{row.month || monthBucket()}</td>
                        <td>{row.code || "—"}</td>
                        <td className={styles.strong}>{row.name}</td>
                        <td>{row.channel || "—"}</td>
                        <td>{row.phone || "—"}</td>
                        <td>{row.email || "—"}</td>
                        <td>{formatLeadAddress(row) || "—"}</td>
                        <td>{row.stage || "Inquiry"}</td>
                        <td>{row.source || "Community event"}</td>
                        <td>{row.notes || "—"}</td>
                        <td>{row.office || offices[0]}</td>
                        <td>{row.status || "New"}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                {parsed.rows.length > PREVIEW_ROWS && <span className={styles.more}>+ {parsed.rows.length - PREVIEW_ROWS} more</span>}
              </div>
            </div>
          </li>
        )}
      </ol>

      {result && (
        <div className={cx(styles.result, result.ok ? styles.resultOk : styles.resultError)} role="status">
          <Icon name={result.ok ? "checkCircle" : "alert"} size={18} strokeWidth={2} />
          <span className={styles.resultText}>
            {result.ok ? (
              <>
                Imported <strong>{result.imported}</strong> lead{result.imported === 1 ? "" : "s"} for {client?.name}
                {result.skipped > 0 && ` (${result.skipped} invalid row${result.skipped === 1 ? "" : "s"} skipped)`}.
              </>
            ) : (
              result.error
            )}
          </span>
          {result.ok && client && (
            <Button size="sm" icon="eye" href={routes.admin.clientPortal(client.id).leads}>
              See it in their portal
            </Button>
          )}
        </div>
      )}

      <footer className={styles.footer}>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" icon="upload" disabled={!ready} onClick={submit}>
          {pending ? "Importing…" : parsed?.rows.length && client ? `Import ${parsed.rows.length} lead${parsed.rows.length === 1 ? "" : "s"} to ${client.name}` : "Import leads"}
        </Button>
      </footer>
    </Card>
  );
}
