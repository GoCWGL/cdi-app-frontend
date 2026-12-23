"use client";

import { Fragment, useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dot } from "@/components/ui/Dot";
import { Dropdown } from "@/components/ui/Dropdown";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { Panel } from "@/components/ui/Panel";
import { Table } from "@/components/ui/Table";
import { Tooltip } from "@/components/ui/Tooltip";
import { avatarTone, toneClass } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import { leadStatusTone, officeTone } from "../lead-tones";
import { formatLeadAddress } from "../lib/address";
import type { LeadsData } from "../types";
import styles from "./ClientLeadsPanel.module.scss";

const ALL = "all";

type ClientLeadsPanelProps = LeadsData & {
  /** Header action next to Export CSV, e.g. Add leads. */
  action?: ReactNode;
};

/**
 * Leads tab of an admin's full profile of a client: the same leads the client
 * sees on their portal, in one solid panel with a month switcher, filters and
 * a table with call/email actions. Filtering is client-side for now.
 */
export function ClientLeadsPanel({ months, leads, offices, statuses, sources, action }: ClientLeadsPanelProps) {
  // Open on every lead, all months combined; the Month filter narrows it down.
  const [month, setMonth] = useState("All");
  const [office, setOffice] = useState(ALL);
  const [status, setStatus] = useState(ALL);
  const [source, setSource] = useState(ALL);
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const inMonth = leads.filter((lead) => month === "All" || lead.month === month);
  const rows = inMonth.filter(
    (lead) =>
      (office === ALL || lead.office === office) &&
      (status === ALL || lead.status === status) &&
      (source === ALL || lead.source === source) &&
      (!q || `${lead.code} ${lead.name} ${lead.phone} ${lead.email} ${formatLeadAddress(lead)}`.toLowerCase().includes(q)),
  );
  const filtered = office !== ALL || status !== ALL || source !== ALL || q !== "";
  const clearFilters = () => {
    setOffice(ALL);
    setStatus(ALL);
    setSource(ALL);
    setQuery("");
  };

  return (
    <Panel
      title="Leads"
      subtitle="Every lead captured for this client. Leads you add show on their portal right away."
      delay={2}
      flush
      aside={
        <span className={styles.headActions}>
          <Button size="sm" icon="download">
            Export CSV
          </Button>
          {action}
        </span>
      }
      footer={
        <>
          <span className={styles.statusSummary}>
            {statuses.map((s) => {
              const count = rows.filter((r) => r.status === s).length;
              return (
                <span key={s} className={cx(styles.statusItem, toneClass(leadStatusTone(s)))}>
                  <span aria-hidden="true" className={styles.statusDot} />
                  {s}
                  <strong>{count}</strong>
                </span>
              );
            })}
          </span>
          <span className={styles.showing} aria-live="polite">
            Showing <strong>{rows.length}</strong> of {inMonth.length}
          </span>
        </>
      }
    >
      <div className={styles.toolbar}>
        <div className={styles.filters}>
          <Dropdown
            label="Month"
            icon="calendar"
            variant="primary"
            value={month}
            onChange={setMonth}
            options={months.map((m) => ({ value: m.id, label: m.label, count: m.total }))}
          />
          <label className={styles.search}>
            <Icon name="search" size={15} strokeWidth={2} className={styles.searchIcon} />
            <span className="sr-only">Search leads</span>
            <input type="search" placeholder="Search name, code, email or phone" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <FilterDropdown label="Office" allLabel="All offices" value={office} onChange={setOffice} options={offices} />
          <FilterDropdown label="Status" allLabel="All statuses" value={status} onChange={setStatus} options={statuses} />
          <FilterDropdown label="Source" allLabel="All sources" value={source} onChange={setSource} options={sources} />
          {filtered && (
            <button type="button" className={styles.clear} onClick={clearFilters}>
              <Icon name="close" size={13} strokeWidth={2.2} />
              Clear
            </button>
          )}
        </div>
      </div>

      <Table minWidth={1160} className={styles.table}>
        <thead>
          <tr>
            <th>Lead</th>
            <th>Code</th>
            <th>Phone</th>
            <th>Office</th>
            <th>Source</th>
            <th>Status</th>
            <th>Stage</th>
            <th>Month</th>
            <th>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((lead, i) => {
            const open = openId === lead.id;
            const tel = `tel:${lead.phone.replace(/[^0-9+]/g, "")}`;
            const toggle = () => setOpenId(open ? null : lead.id);
            return (
              <Fragment key={lead.id}>
                <tr className={cx(styles.row, open && styles.rowOpen)}>
                  <td>
                    <span className={styles.person}>
                      <Avatar name={lead.name} tone={avatarTone(i)} size="md" />
                      <span className={styles.stack}>
                        <span className={styles.strong}>{lead.name}</span>
                        {lead.email ? (
                          <a href={`mailto:${lead.email}`} className={styles.subLink}>
                            {lead.email}
                          </a>
                        ) : (
                          <span className={styles.sub}>No email</span>
                        )}
                      </span>
                    </span>
                  </td>
                  <td className={styles.cellText}>{lead.code || "—"}</td>
                  <td className={styles.mono}>{lead.phone || "—"}</td>
                  <td>
                    <span className={styles.office}>
                      <Dot tone={officeTone(lead.office)} />
                      {lead.office}
                    </span>
                  </td>
                  <td>
                    <span className={styles.stack}>
                      <span className={styles.cellText}>{lead.source}</span>
                      <span className={styles.sub}>{lead.channel}</span>
                    </span>
                  </td>
                  <td>
                    <Badge tone={leadStatusTone(lead.status)} size="sm">
                      {lead.status}
                    </Badge>
                  </td>
                  <td className={styles.cellText}>{lead.stage}</td>
                  <td className={styles.muted}>{lead.month}</td>
                  <td className={styles.actions}>
                    {lead.phone && (
                      <Tooltip label="Call lead">
                        <a href={tel} className={styles.iconAction} aria-label={`Call ${lead.name}`}>
                          <Icon name="phone" size={15} strokeWidth={2} />
                        </a>
                      </Tooltip>
                    )}
                    {lead.email && (
                      <Tooltip label="Email lead">
                        <a href={`mailto:${lead.email}`} className={styles.iconAction} aria-label={`Email ${lead.name}`}>
                          <Icon name="mail" size={15} strokeWidth={2} />
                        </a>
                      </Tooltip>
                    )}
                    <Tooltip label={open ? "Hide details" : "Show details"}>
                      <button
                        type="button"
                        onClick={toggle}
                        aria-expanded={open}
                        aria-controls={`lead-${lead.id}-notes`}
                        aria-label={`${open ? "Hide" : "Show"} details for ${lead.name}`}
                        className={cx(styles.iconAction, open && styles.iconActionOn)}
                      >
                        <Icon name="chevronDown" size={15} strokeWidth={2.2} className={styles.chevron} />
                      </button>
                    </Tooltip>
                  </td>
                </tr>
                {open && (
                  <tr id={`lead-${lead.id}-notes`} className={styles.notesRow}>
                    <td colSpan={9}>
                      <div className={styles.notes}>
                        <Icon name="message" size={16} strokeWidth={2} className={styles.notesIcon} />
                        <div className={styles.notesText}>
                          <span className={styles.notesLabel}>Business address</span>
                          <p>{formatLeadAddress(lead) || "No address given."}</p>
                          <span className={styles.notesLabel}>Notes</span>
                          <p>{lead.notes || "No notes yet."}</p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </Table>
      {rows.length === 0 && (
        <EmptyState
          title={inMonth.length === 0 ? (month === "All" ? "No leads yet" : "No leads in this month") : "No leads match these filters"}
          description={inMonth.length === 0 ? "Leads you add or import for this client show up here." : "Try another office, status or source."}
        />
      )}
    </Panel>
  );
}

function FilterDropdown({ label, allLabel, value, onChange, options }: { label: string; allLabel: string; value: string; onChange: (v: string) => void; options: readonly string[] }) {
  return (
    <Dropdown
      label={label}
      value={value}
      onChange={onChange}
      active={value !== ALL}
      options={[{ value: ALL, label: allLabel }, ...options.map((o) => ({ value: o, label: o }))]}
    />
  );
}
