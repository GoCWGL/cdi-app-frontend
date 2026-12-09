"use client";

import { useState } from "react";
import { Toolbar, toolbarSearchClass } from "@/components/layout/Toolbar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { SearchField } from "@/components/ui/SearchField";
import { Table } from "@/components/ui/Table";
import { UnderlineTabs } from "@/components/ui/UnderlineTabs";
import { cx } from "@/utils/cx";
import { formatCurrency } from "@/utils/format/currency";
import { otherStatuses, transactionTone } from "../lib/transaction-tones";
import type { Transaction } from "../types";
import tableStyles from "./FinanceTable.module.scss";
import styles from "./FinanceOverview.module.scss";

type View = "all" | "Paid" | "Pending" | "Upcoming" | "Overdue" | "other";

const inView = (t: Transaction, view: View) => (view === "all" ? true : view === "other" ? otherStatuses.includes(t.status) : t.status === view);

/** Every invoice and payment in one table, filtered by status. */
export function TransactionLedger({ transactions }: { transactions: Transaction[] }) {
  const [view, setView] = useState<View>("all");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const searched = transactions.filter((t) => !q || `${t.reference} ${t.client} ${t.description} ${t.status}`.toLowerCase().includes(q));
  const shown = searched.filter((t) => inView(t, view));
  const count = (v: View) => searched.filter((t) => inView(t, v)).length;
  const total = shown.reduce((sum, t) => sum + t.amount, 0);

  return (
    <Card padding="xs" className="u-rise u-delay-3">
      <div className={styles.ledgerHead}>
        <UnderlineTabs
          ariaLabel="Transaction status"
          value={view}
          onChange={setView}
          tabs={[
            { value: "all", label: "All", count: count("all") },
            { value: "Paid", label: "Paid", count: count("Paid") },
            { value: "Pending", label: "Pending", count: count("Pending") },
            { value: "Upcoming", label: "Upcoming", count: count("Upcoming") },
            { value: "Overdue", label: "Overdue", count: count("Overdue"), countStyle: "primary" },
            { value: "other", label: "Other", count: count("other") },
          ]}
        />
        <Toolbar end={<span className={tableStyles.total}>{formatCurrency(total)} across {shown.length} transactions</span>}>
          <SearchField id="transaction-search" label="Search transactions" placeholder="Search by practice, invoice or item" value={query} onChange={(e) => setQuery(e.target.value)} className={toolbarSearchClass} />
        </Toolbar>
      </div>

      {shown.length === 0 ? (
        <EmptyState title="No transactions" description={view === "all" && !q ? "Invoices and payments show here as soon as you create them." : "Nothing matches this view."} />
      ) : (
        <Table minWidth={860} density="compact">
          <thead>
            <tr>
              <th>Date</th>
              <th>Transaction</th>
              <th>Practice</th>
              <th className={tableStyles.right}>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((t) => (
              <tr key={`${t.kind}-${t.id}`} className={tableStyles.row}>
                <td className={tableStyles.muted}>
                  <span className={tableStyles.stack}>
                    <span>{t.dateLabel}</span>
                    <span className={tableStyles.sub}>{t.kind === "Payment" ? "Payment date" : "Due date"}</span>
                  </span>
                </td>
                <td>
                  <span className={styles.txn}>
                    <span className={cx(styles.kindIcon, t.kind === "Payment" ? styles.kindPayment : styles.kindInvoice)} aria-hidden="true">
                      <Icon name={t.kind === "Payment" ? "card" : "receipt"} size={14} strokeWidth={2} />
                    </span>
                    <span className={tableStyles.stack}>
                      <span className={styles.txnTitle}>
                        <span className={tableStyles.mono}>{t.reference}</span>
                        <span className={styles.kindLabel}>{t.kind}</span>
                      </span>
                      <span className={tableStyles.sub}>
                        {t.description}
                        {t.description && t.detail ? " · " : ""}
                        {t.detail}
                      </span>
                    </span>
                  </span>
                </td>
                <td className={tableStyles.strong}>{t.client}</td>
                <td className={cx(tableStyles.right, tableStyles.amount, (t.status === "Failed" || t.status === "Void") && styles.struck, t.status === "Overdue" && tableStyles.danger)}>
                  {t.status === "Refunded" ? `−${formatCurrency(t.amount)}` : formatCurrency(t.amount)}
                </td>
                <td>
                  <Badge tone={transactionTone[t.status]} size="sm">
                    {t.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Card>
  );
}
