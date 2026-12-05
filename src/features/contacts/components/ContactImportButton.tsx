"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition, type ChangeEvent } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Table } from "@/components/ui/Table";
import { cx } from "@/utils/cx";
import { buildContactsCsvTemplate, contactsCsvColumns, parseContactsCsv, type ParsedContacts } from "../lib/parse-contacts-csv";
import type { ContactImportResult, ContactImportRow } from "../types";
import styles from "./ContactImport.module.scss";

const MAX_FILE_BYTES = 2 * 1024 * 1024;
const PREVIEW_ROWS = 8;

type ContactImportButtonProps = {
  onImport: (rows: ContactImportRow[]) => Promise<ContactImportResult>;
  /** Tag names that already exist, to show which ones the import will create. */
  existingTags: string[];
};

function downloadTemplate() {
  const url = URL.createObjectURL(new Blob([buildContactsCsvTemplate()], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "contacts-import-template.csv";
  a.click();
  URL.revokeObjectURL(url);
}

/** "Import" on the Contacts page: CSV (file or paste) → preview → import, creating missing tags. */
export function ContactImportButton({ onImport, existingTags }: ContactImportButtonProps) {
  const id = useId();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"file" | "paste">("file");
  const [fileName, setFileName] = useState<string | null>(null);
  const [pasted, setPasted] = useState("");
  const [parsed, setParsed] = useState<ParsedContacts | null>(null);
  const [result, setResult] = useState<ContactImportResult | null>(null);
  const [pending, startTransition] = useTransition();

  const known = new Set(existingTags.map((t) => t.toLowerCase()));
  const newTags = parsed?.tags.filter((t) => !known.has(t.toLowerCase())) ?? [];
  const ready = !!parsed && parsed.rows.length > 0 && !pending;

  const reset = () => {
    setParsed(null);
    setPasted("");
    setFileName(null);
  };
  const close = () => {
    setOpen(false);
    setResult(null);
    reset();
  };

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    setResult(null);
    if (!file) return;
    setFileName(file.name);
    if (file.size > MAX_FILE_BYTES) {
      setParsed({ rows: [], missingName: 0, tags: [], ignoredColumns: [], error: "That file is over 2 MB. Split it into smaller files." });
      return;
    }
    setParsed(parseContactsCsv(await file.text()));
  };

  const onPaste = (text: string) => {
    setPasted(text);
    setResult(null);
    setParsed(text.trim() ? parseContactsCsv(text) : null);
  };

  const submit = () => {
    if (!parsed) return;
    startTransition(async () => {
      const res = await onImport(parsed.rows);
      setResult(res);
      if (res.ok) {
        reset();
        router.refresh();
      }
    });
  };

  return (
    <>
      <Button variant="glass" icon="upload" onClick={() => setOpen(true)}>
        Import
      </Button>
      <Modal
        open={open}
        onClose={close}
        size="lg"
        title="Import contacts"
        description="Upload a CSV. Tags in the Tags column (separate several with ; or |) are created automatically if they don’t exist yet."
        icon={<Icon name="upload" size={20} strokeWidth={2} />}
        footer={
          <>
            <Button variant="glass" onClick={close}>
              {result?.ok ? "Done" : "Cancel"}
            </Button>
            <Button variant="primary" raised disabled={!ready} onClick={submit}>
              {pending ? "Importing…" : parsed?.rows.length ? `Import ${parsed.rows.length} contact${parsed.rows.length === 1 ? "" : "s"}` : "Import"}
            </Button>
          </>
        }
      >
        <div className={styles.body}>
          <div className={styles.row}>
            <SegmentedControl
              ariaLabel="How to add contacts"
              variant="muted"
              size="sm"
              value={mode}
              onChange={setMode}
              options={[
                { value: "file", label: "Upload CSV" },
                { value: "paste", label: "Paste" },
              ]}
            />
            <span className={styles.spacer} />
            <Button size="sm" icon="download" onClick={downloadTemplate}>
              Download CSV template
            </Button>
          </div>

          {mode === "file" ? (
            <label className={styles.drop}>
              <input type="file" accept=".csv,text/csv,.tsv,text/tab-separated-values" className="sr-only" onChange={onFile} />
              <Icon name="file" size={22} />
              <span className={styles.dropTitle}>{fileName ?? "Choose a CSV file"}</span>
              <span className={styles.hint}>Columns: {contactsCsvColumns.map((c) => (c === "Name" ? "Name (required)" : c)).join(", ")}</span>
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
                placeholder={'Name,Email,Company,Tags\nJane Doe,jane@example.com,Example Dental,"VIP; Health fair"'}
              />
            </>
          )}

          {parsed?.error && (
            <p className={styles.error} role="alert">
              <Icon name="alert" size={14} strokeWidth={2} /> {parsed.error}
            </p>
          )}

          {parsed && parsed.rows.length > 0 && (
            <>
              <div className={styles.row}>
                <span className={styles.label}>Preview</span>
                <Badge tone="success" size="sm">
                  {parsed.rows.length} ready
                </Badge>
                {parsed.missingName > 0 && (
                  <Badge tone="warning" size="sm">
                    {parsed.missingName} without a name skipped
                  </Badge>
                )}
                {parsed.ignoredColumns.length > 0 && <span className={styles.hint}>Ignored columns: {parsed.ignoredColumns.join(", ")}</span>}
              </div>
              {newTags.length > 0 && (
                <div className={styles.row}>
                  <span className={styles.label}>New tags to create</span>
                  <span className={styles.tags}>
                    {newTags.map((tag) => (
                      <Badge key={tag} tone="info" size="sm">
                        {tag}
                      </Badge>
                    ))}
                  </span>
                </div>
              )}
              <div className={styles.preview}>
                <Table minWidth={720} density="compact">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Company</th>
                      <th>Lifecycle</th>
                      <th>Tags</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsed.rows.slice(0, PREVIEW_ROWS).map((row, i) => (
                      <tr key={i}>
                        <td className={styles.strong}>{row.name}</td>
                        <td>{row.email || "—"}</td>
                        <td>{row.company || "—"}</td>
                        <td>{row.lifecycle}</td>
                        <td>
                          <span className={styles.tags}>
                            {row.tags.length === 0
                              ? "—"
                              : row.tags.map((tag) => (
                                  <Badge key={tag} variant="tag" size="sm">
                                    {tag}
                                  </Badge>
                                ))}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                {parsed.rows.length > PREVIEW_ROWS && <span className={styles.more}>+ {parsed.rows.length - PREVIEW_ROWS} more</span>}
              </div>
            </>
          )}

          {result && (
            <div className={cx(styles.result, result.ok ? styles.resultOk : styles.resultError)} role="status">
              <Icon name={result.ok ? "checkCircle" : "alert"} size={18} strokeWidth={2} />
              <div>
                {result.ok ? (
                  <>
                    Imported {result.imported} contact{result.imported === 1 ? "" : "s"}
                    {result.updated > 0 && `, added tags to ${result.updated} existing`}
                    {result.skipped > 0 && `, skipped ${result.skipped}`}.
                    {result.tagsCreated.length > 0 && ` Created tag${result.tagsCreated.length === 1 ? "" : "s"}: ${result.tagsCreated.join(", ")}.`}
                    {result.errors.length > 0 && (
                      <ul className={styles.errors}>
                        {result.errors.map((e) => (
                          <li key={e}>{e}</li>
                        ))}
                      </ul>
                    )}
                  </>
                ) : (
                  result.error
                )}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
