"use client";

import Link from "next/link";
import { useState } from "react";
import { SplitLayout } from "@/components/layout/SplitLayout";
import { Toolbar, toolbarSearchClass } from "@/components/layout/Toolbar";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconTile } from "@/components/ui/IconTile";
import { SelectField } from "@/components/ui/Field";
import { SearchField } from "@/components/ui/SearchField";
import { Table } from "@/components/ui/Table";
import type { Tone } from "@/components/ui/tone";
import { UnderlineTabs } from "@/components/ui/UnderlineTabs";
import { routes } from "@/config/routes";
import { docKindMeta, docStatusTone, needsSignature } from "../lib/document-meta";
import { ALL_CLIENTS, type CrmDocument, type DocumentsData } from "../types";
import styles from "./DocumentsWorkspace.module.scss";

type View = "all" | "awaiting" | "signed" | "draft";

const ownerTone: Record<string, Tone> = { "Alex Morgan": "indigo", "Jamie Lee": "pink", "Riley Park": "green" };

const inView: Record<View, (d: CrmDocument) => boolean> = {
  all: () => true,
  awaiting: (d) => needsSignature(d.status),
  signed: (d) => d.status === "Signed",
  draft: (d) => d.status === "Draft",
};

type DocumentsWorkspaceProps = Pick<DocumentsData, "documents" | "templates"> & {
  /** Every client, for the client filter. */
  clients: { id: string; name: string }[];
};

const ANY = "any";
const INTERNAL = "internal";

/** Admin documents for every client, filterable by client. */
export function DocumentsWorkspace({ documents, templates, clients }: DocumentsWorkspaceProps) {
  const [view, setView] = useState<View>("all");
  const [query, setQuery] = useState("");
  const [client, setClient] = useState(ANY);

  const clientOptions = [
    { value: ANY, label: "All clients" },
    ...clients.map((c) => ({ value: c.id, label: c.name })),
    { value: ALL_CLIENTS, label: "Shared with every client" },
    { value: INTERNAL, label: "Internal only" },
  ];
  // A client's filter includes shared documents, since those are in their portal too.
  const forClient = (d: CrmDocument) =>
    client === ANY ||
    (client === INTERNAL ? d.clientId === null : client === ALL_CLIENTS ? d.clientId === ALL_CLIENTS : d.clientId === client || d.clientId === ALL_CLIENTS);

  const q = query.trim().toLowerCase();
  const searched = documents.filter((d) => forClient(d) && (!q || `${d.name} ${d.client}`.toLowerCase().includes(q)));
  const shown = searched.filter(inView[view]);
  const count = (v: View) => searched.filter(inView[v]).length;

  return (
    <SplitLayout
      aside={
        <Card className="u-slide u-delay-3">
          <CardHeader title="Templates" subtitle="Start from a proven document" />
          <ul className={styles.templates}>
            {templates.map((t) => (
              <li key={t.name} className={styles.template}>
                <IconTile icon="file" tone="primary" size="sm" />
                <span className={styles.templateText}>
                  <span className={styles.templateName}>{t.name}</span>
                  <span className={styles.templateUses}>Used {t.uses} times</span>
                </span>
                <Button size="sm" aria-label={`Use ${t.name} template`}>
                  Use
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      }
    >
      <UnderlineTabs
        ariaLabel="Document views"
        className="u-rise u-delay-2"
        value={view}
        onChange={setView}
        tabs={[
          { value: "all", label: "All", count: count("all") },
          { value: "awaiting", label: "Out for signature", count: count("awaiting"), countStyle: "primary" },
          { value: "signed", label: "Signed", count: count("signed") },
          { value: "draft", label: "Drafts", count: count("draft") },
        ]}
      />
      <Toolbar className="u-rise u-delay-2">
        <SearchField id="doc-search" label="Search documents" placeholder="Search by name or client" value={query} onChange={(e) => setQuery(e.target.value)} className={toolbarSearchClass} />
        <SelectField id="doc-client" label="Client" labelStyle="compact" options={clientOptions} value={client} onChange={(e) => setClient(e.target.value)} />
      </Toolbar>
      <Card padding="xs" className="u-rise u-delay-3">
        {shown.length === 0 ? (
          <EmptyState title="No documents" description="Nothing matches this view yet." />
        ) : (
          <Table minWidth={720} density="compact">
            <thead>
              <tr>
                <th>Document</th>
                <th>Client</th>
                <th>Status</th>
                <th>Owner</th>
                <th>Updated</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((d) => (
                <tr key={d.id} className={styles.row}>
                  <td>
                    <span className={styles.doc}>
                      <IconTile icon={docKindMeta[d.kind].icon} tone={docKindMeta[d.kind].tone} size="sm" />
                      <span className={styles.stack}>
                        <span className={styles.strong}>{d.name}</span>
                        <span className={styles.sub}>{d.kind}</span>
                      </span>
                    </span>
                  </td>
                  <td className={styles.secondary}>
                    {d.clientId && d.clientId !== ALL_CLIENTS ? (
                      <Link href={routes.admin.clientPortal(d.clientId).marketing} className={styles.clientLink} title="Open in their portal">
                        {d.client}
                      </Link>
                    ) : (
                      d.client
                    )}
                  </td>
                  <td>
                    <Badge tone={docStatusTone[d.status]} size="sm">
                      {d.status}
                    </Badge>
                  </td>
                  <td>
                    <Avatar name={d.owner} tone={ownerTone[d.owner] ?? "sky"} size="sm" />
                    <span className="sr-only">{d.owner}</span>
                  </td>
                  <td className={styles.muted}>{d.updated}</td>
                  <td className={styles.action}>
                    {needsSignature(d.status) ? (
                      <Button size="sm" icon="send">
                        Remind
                      </Button>
                    ) : (
                      <Button size="sm" icon="download" aria-label={`Download ${d.name}`}>
                        PDF
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </SplitLayout>
  );
}
