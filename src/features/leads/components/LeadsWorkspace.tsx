"use client";

import { Fragment, useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dot } from "@/components/ui/Dot";
import { EmptyState } from "@/components/ui/EmptyState";
import { SelectField, TextField } from "@/components/ui/Field";
import { avatarTone } from "@/components/ui/tone";
import { Table } from "@/components/ui/Table";
import { cx } from "@/utils/cx";
import { leadStatusTone, officeTone } from "../lead-tones";
import type { LeadsData } from "../types";
import styles from "./LeadsWorkspace.module.scss";

const ALL_OFFICES = "All offices";
const ALL_STATUSES = "All statuses";
const ALL_SOURCES = "All sources";

/** Month tiles, filters and the expandable leads table. Filtering is client-side for now. */
export function LeadsWorkspace({ months, leads, offices, statuses, sources }: LeadsData) {
  // Months arrive newest first after "All", so open on the latest month (where fresh imports land).
  const [month, setMonth] = useState(() => months.find((m) => m.id !== "All")?.id ?? "All");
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
      (!q || `${lead.name} ${lead.phone} ${lead.email}`.toLowerCase().includes(q)),
  );

  return (
    <>
      <section aria-label="Monthly totals" className={styles.months}>
        {months.map((m, i) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={month === m.id}
            onClick={() => setMonth(m.id)}
            className={cx(styles.month, month === m.id && styles.monthOn, "u-lift u-rise")}
            style={{ animationDelay: `${100 + i * 70}ms` }}
          >
            <span className={styles.monthLabel}>{m.label}</span>
            <span className={styles.monthTotal}>{m.total}</span>
            <span className={styles.monthSub}>total leads</span>
          </button>
        ))}
      </section>

      <section className={`${styles.filters} u-rise u-delay-2`}>
        <TextField
          id="lead-q"
          type="search"
          label="Search"
          labelStyle="compact"
          placeholder="Name, email or phone"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={styles.searchField}
        />
        <SelectField id="f-office" label="Office" labelStyle="compact" options={[ALL_OFFICES, ...offices]} value={office} onChange={(e) => setOffice(e.target.value)} className={styles.selectField} />
        <SelectField id="f-status" label="Status" labelStyle="compact" options={[ALL_STATUSES, ...statuses]} value={status} onChange={(e) => setStatus(e.target.value)} className={styles.selectField} />
        <SelectField id="f-source" label="Source" labelStyle="compact" options={[ALL_SOURCES, ...sources]} value={source} onChange={(e) => setSource(e.target.value)} className={styles.selectField} />
        <span className={styles.spacer} />
        <span className={styles.count} aria-live="polite">
          Showing {rows.length} leads
        </span>
      </section>

      <Card padding="xs" className="u-rise u-delay-3">
        <Table minWidth={1240} density="compact">
          <thead>
            <tr>
              <th>Office</th>
              <th>Month</th>
              <th>Contact / Lead name</th>
              <th>Business connect</th>
              <th>Contact number</th>
              <th>Email</th>
              <th>Status</th>
              <th>Stage</th>
              <th>Source</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((lead, i) => {
              const open = openId === lead.id;
              const tel = `tel:${lead.phone.replace(/[^0-9]/g, "")}`;
              return (
                <Fragment key={lead.id}>
                  <tr className={cx(styles.row, "u-rise")} style={{ animationDelay: `${200 + i * 50}ms` }}>
                    <td>
                      <span className={styles.office}>
                        <Dot tone={officeTone[lead.office]} />
                        {lead.office}
                      </span>
                    </td>
                    <td className={styles.nowrapMuted}>{lead.month}</td>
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
                      <a href={tel} className={styles.plainLink}>
                        {lead.phone}
                      </a>
                    </td>
                    <td>
                      <a href={`mailto:${lead.email}`} className={styles.plainLink}>
                        {lead.email}
                      </a>
                    </td>
                    <td>
                      <Badge tone={leadStatusTone[lead.status]}>{lead.status}</Badge>
                    </td>
                    <td className={styles.nowrap}>{lead.stage}</td>
                    <td className={styles.nowrap}>{lead.source}</td>
                    <td className={styles.notesCell}>
                      <span title={lead.notes} className={styles.notes}>
                        {lead.notes}
                      </span>
                    </td>
                  </tr>
                  {open && (
                    <tr id={`lead-${lead.id}-details`} className={styles.detailRow}>
                      <td colSpan={10}>
                        <div className={`${styles.detail} u-slide`}>
                          <div className={styles.detailText}>
                            <span className={styles.eyebrow}>Notes from our team</span>
                            <span className={styles.detailNotes}>{lead.notes}</span>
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
