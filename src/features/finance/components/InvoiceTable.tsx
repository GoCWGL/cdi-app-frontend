"use client";

import { useState } from "react";
import { Toolbar, toolbarSearchClass } from "@/components/layout/Toolbar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { SearchField } from "@/components/ui/SearchField";
import { Table } from "@/components/ui/Table";
import type { Tone } from "@/components/ui/tone";
import { UnderlineTabs } from "@/components/ui/UnderlineTabs";
import { cx } from "@/utils/cx";
import { formatCurrency } from "@/utils/format/currency";
import type { Invoice, InvoiceStatus } from "../types";
import styles from "./FinanceTable.module.scss";

type View = "all" | InvoiceStatus;

const statusTone: Record<InvoiceStatus, Tone> = { Draft: "neutral", Sent: "info", Overdue: "danger", Paid: "success" };

export function InvoiceTable({ invoices }: { invoices: Invoice[] }) {
  const [view, setView] = useState<View>("all");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const searched = invoices.filter((i) => !q || `${i.number} ${i.client} ${i.description}`.toLowerCase().includes(q));
  const shown = searched.filter((i) => view === "all" || i.status === view);
  const count = (s: InvoiceStatus) => searched.filter((i) => i.status === s).length;
  const total = shown.reduce((sum, i) => sum + i.amount, 0);

  return (
    <>
      <UnderlineTabs
        ariaLabel="Invoice status"
        className="u-rise u-delay-2"
        value={view}
        onChange={setView}
        tabs={[
          { value: "all", label: "All", count: searched.length },
          { value: "Draft", label: "Drafts", count: count("Draft") },
          { value: "Sent", label: "Awaiting payment", count: count("Sent") },
          { value: "Overdue", label: "Overdue", count: count("Overdue"), countStyle: "primary" },
          { value: "Paid", label: "Paid", count: count("Paid") },
        ]}
      />
      <Toolbar className="u-rise u-delay-2" end={<span className={styles.total}>{formatCurrency(total)} across {shown.length} invoices</span>}>
        <SearchField id="invoice-search" label="Search invoices" placeholder="Search by number, practice or item" value={query} onChange={(e) => setQuery(e.target.value)} className={toolbarSearchClass} />
      </Toolbar>
      <Card padding="xs" className="u-rise u-delay-3">
        {shown.length === 0 ? (
          <EmptyState title="No invoices" description="Nothing matches this view." />
        ) : (
          <Table minWidth={820} density="compact">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Practice</th>
                <th>Issued</th>
                <th>Due</th>
                <th className={styles.right}>Amount</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((i) => (
                <tr key={i.id} className={styles.row}>
                  <td>
                    <span className={styles.stack}>
                      <span className={styles.mono}>{i.number}</span>
                      <span className={styles.sub}>{i.description}</span>
                    </span>
                  </td>
                  <td className={styles.strong}>{i.client}</td>
                  <td className={styles.muted}>{i.issued}</td>
                  <td className={cx(styles.muted, i.status === "Overdue" && styles.danger)}>{i.due}</td>
                  <td className={cx(styles.right, styles.amount)}>{formatCurrency(i.amount)}</td>
                  <td>
                    <Badge tone={statusTone[i.status]} size="sm">
                      {i.status}
                    </Badge>
                  </td>
                  <td className={styles.right}>
                    {i.status === "Draft" && (
                      <Button size="sm" variant="primary" icon="send">
                        Send
                      </Button>
                    )}
                    {(i.status === "Sent" || i.status === "Overdue") && (
                      <Button size="sm" icon="bell">
                        Remind
                      </Button>
                    )}
                    {i.status === "Paid" && (
                      <Button size="sm" icon="download" aria-label={`Download ${i.number}`}>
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
    </>
  );
}
