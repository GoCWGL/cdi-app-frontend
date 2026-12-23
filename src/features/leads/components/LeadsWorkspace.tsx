"use client";

import { Fragment, useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dot } from "@/components/ui/Dot";
import { EmptyState } from "@/components/ui/EmptyState";
import { Dropdown } from "@/components/ui/Dropdown";
import { Icon } from "@/components/ui/Icon";
import { avatarTone } from "@/components/ui/tone";
import { Table } from "@/components/ui/Table";
import { cx } from "@/utils/cx";
import { leadStatusTone, officeTone } from "../lead-tones";
import { formatLeadAddress } from "../lib/address";
import type { LeadsData } from "../types";
import styles from "./LeadsWorkspace.module.scss";

const ALL_OFFICES = "All offices";
const ALL_STATUSES = "All statuses";
const ALL_SOURCES = "All sources";

/** Filters (month first) and the expandable leads table, its columns in the lead sheet's order, then Office and Status. Filtering is client-side for now. */
export function LeadsWorkspace({ months, leads, offices, statuses, sources }: LeadsData) {
  // Open on every lead, all months combined; the Month filter narrows it down.
  const [month, setMonth] = useState("All");
  const [office, setOffice] = useState(ALL_OFFICES);
  const [status, setStatus] = useState(ALL_STATUSES);
  const [source, setSource] = useState(ALL_SOURCES);
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>("l2");

  const q = query.trim().toLowerCase();
  const rows = leads.filter(
    (lead) =>
      (month === "All" || lead.month === month) &&
      (office === ALL_OFFICES || lead.office === office) &&
      (status === ALL_STATUSES || lead.status === status) &&
      (source === ALL_SOURCES || lead.source === source) &&
      (!q || `${lead.code} ${lead.name} ${lead.phone} ${lead.email} ${formatLeadAddress(lead)}`.toLowerCase().includes(q)),
  );

  return (
    <>
      <section className={`${styles.filters} u-rise u-delay-2`}>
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
        <Dropdown label="Office" value={office} onChange={setOffice} active={office !== ALL_OFFICES} options={[ALL_OFFICES, ...offices].map((o) => ({ value: o, label: o }))} />
        <Dropdown label="Status" value={status} onChange={setStatus} active={status !== ALL_STATUSES} options={[ALL_STATUSES, ...statuses].map((o) => ({ value: o, label: o }))} />
        <Dropdown label="Source" value={source} onChange={setSource} active={source !== ALL_SOURCES} options={[ALL_SOURCES, ...sources].map((o) => ({ value: o, label: o }))} />
        <span className={styles.spacer} />
        <span className={styles.count} aria-live="polite">
          Showing {rows.length} leads
        </span>
      </section>

      <Card padding="xs" className="u-rise u-delay-3">
        <Table minWidth={1560} density="compact">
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
            {rows.map((lead, i) => {
              const open = openId === lead.id;
              const tel = `tel:${lead.phone.replace(/[^0-9]/g, "")}`;
              const address = formatLeadAddress(lead);
              return (
                <Fragment key={lead.id}>
                  <tr className={cx(styles.row, "u-rise")} style={{ animationDelay: `${200 + i * 50}ms` }}>
                    <td className={styles.nowrapMuted}>{lead.month}</td>
                    <td className={styles.nowrap}>{lead.code || "—"}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => setOpenId(open ? null : lead.id)}
                        aria-expanded={open}
                        aria-controls={`lead-${lead.id}-details`}
                        className={styles.person}
                      >
                        <Avatar name={lead.name} tone={avatarTone(i)} size="md" />
                        <span className={styles.personName}>{lead.name}</span>
                      </button>
                    </td>
                    <td className={styles.nowrap}>{lead.channel}</td>
                    <td className={styles.nowrap}>
                      {lead.phone ? (
                        <a href={tel} className={styles.plainLink}>
                          {lead.phone}
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      {lead.email ? (
                        <a href={`mailto:${lead.email}`} className={styles.plainLink}>
                          {lead.email}
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className={styles.notesCell}>
                      <span title={address} className={styles.notes}>
                        {address || "—"}
                      </span>
                    </td>
                    <td className={styles.nowrap}>{lead.stage}</td>
                    <td className={styles.nowrap}>{lead.source}</td>
                    <td className={styles.notesCell}>
                      <span title={lead.notes} className={styles.notes}>
                        {lead.notes || "—"}
                      </span>
                    </td>
                    <td>
                      <span className={styles.office}>
                        <Dot tone={officeTone(lead.office)} />
                        {lead.office}
                      </span>
                    </td>
                    <td>
                      <Badge tone={leadStatusTone(lead.status)}>{lead.status}</Badge>
                    </td>
                  </tr>
                  {open && (
                    <tr id={`lead-${lead.id}-details`} className={styles.detailRow}>
                      <td colSpan={12}>
                        <div className={`${styles.detail} u-slide`}>
                          <div className={styles.detailText}>
                            <span className={styles.eyebrow}>Business address</span>
                            <span className={styles.detailNotes}>{address || "No address given."}</span>
                            <span className={styles.eyebrow}>Notes from our team</span>
                            <span className={styles.detailNotes}>{lead.notes || "No notes yet."}</span>
                          </div>
                          <div className={styles.detailActions}>
                            <Button href={tel} variant="primary" size="md">
                              Call lead
                            </Button>
                            <Button size="md">Add a note for Champion Dentists & Doctors</Button>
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
        {rows.length === 0 && <EmptyState title="No leads match these filters" description="Try another month or office." />}
      </Card>
    </>
  );
}
