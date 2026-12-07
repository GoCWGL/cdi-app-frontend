"use client";

import { useId, useMemo, useState } from "react";
import { Toolbar, toolbarSearchClass } from "@/components/layout/Toolbar";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { SelectField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { SearchField } from "@/components/ui/SearchField";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { cx } from "@/utils/cx";
import { formatPublishDate } from "../lib/post-meta";
import { postStatuses, type PostStatus, type SocialPostRow } from "../types";
import { PostEditorModal } from "./PostEditorModal";
import { PlatformChips, PostThumb, StatusBadge } from "./PostParts";
import styles from "./SocialPosts.module.scss";

type View = "grid" | "board";

type Props = {
  posts: SocialPostRow[];
  clients: { value: string; label: string }[];
  /** Set on a client's profile: only that client's posts, no client column. */
  clientId?: string;
};

const viewOptions = [
  { value: "grid", label: "Grid" },
  { value: "board", label: "Board" },
] as const;

/**
 * Airtable-style base of social post cards: a grid of records or a board of
 * status columns. Click any record to open and edit it.
 */
export function SocialPostsWorkspace({ posts, clients, clientId }: Props) {
  const id = useId();
  const [view, setView] = useState<View>("grid");
  const [query, setQuery] = useState("");
  const [client, setClient] = useState(clientId ?? "all");
  const [status, setStatus] = useState<"all" | PostStatus>("all");
  /** Open record: a post id, "new", or null. */
  const [openId, setOpenId] = useState<string | null>(null);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter(
      (p) =>
        (client === "all" || p.clientId === client) &&
        (status === "all" || p.status === status) &&
        (!q || `${p.title} ${p.caption} ${p.clientName}`.toLowerCase().includes(q)),
    );
  }, [posts, query, client, status]);

  const open = openId && openId !== "new" ? posts.find((p) => p.id === openId) : undefined;
  const waiting = posts.filter((p) => p.status === "Pending approval").length;
  const rejected = posts.filter((p) => p.status === "Not approved").length;

  return (
    <>
      <div className={styles.summary}>
        {postStatuses.map((s) => {
          const n = posts.filter((p) => p.status === s && (client === "all" || p.clientId === client)).length;
          return (
            <button key={s} type="button" className={cx(styles.summaryItem, status === s && styles.summaryOn)} aria-pressed={status === s} onClick={() => setStatus(status === s ? "all" : s)}>
              <StatusBadge status={s} />
              <strong>{n}</strong>
            </button>
          );
        })}
      </div>

      <Toolbar
        end={
          <>
            <SegmentedControl options={viewOptions} value={view} onChange={setView} ariaLabel="View" size="sm" />
            <Button variant="primary" icon="plus" raised onClick={() => setOpenId("new")}>
              New graphic
            </Button>
          </>
        }
      >
        <SearchField id={`${id}-q`} label="Search graphics" placeholder="Search title or caption" value={query} onChange={(e) => setQuery(e.target.value)} className={toolbarSearchClass} />
        {!clientId && (
          <SelectField
            id={`${id}-client`}
            label="Client"
            hideLabel
            options={[{ value: "all", label: "All clients" }, ...clients]}
            value={client}
            onChange={(e) => setClient(e.target.value)}
            controlClassName={styles.filterSelect}
          />
        )}
        <SelectField
          id={`${id}-status`}
          label="Status"
          hideLabel
          options={[{ value: "all", label: "All statuses" }, ...postStatuses.map((s) => ({ value: s, label: s }))]}
          value={status}
          onChange={(e) => setStatus(e.target.value as "all" | PostStatus)}
          controlClassName={styles.filterSelect}
        />
      </Toolbar>

      {(waiting > 0 || rejected > 0) && (
        <p className={styles.notice}>
          <Icon name="bell" size={15} strokeWidth={2} />
          {waiting > 0 && <span>{waiting} waiting on the client.</span>}
          {rejected > 0 && <span>{rejected} not approved — open them to see what to change.</span>}
        </p>
      )}

      {view === "grid" ? (
        <div className={styles.gridWrap}>
          <table className={styles.grid}>
            <thead>
              <tr>
                <th className={styles.colNum}>#</th>
                <th>Graphic</th>
                {!clientId && <th>Client</th>}
                <th>Status</th>
                <th>Platforms</th>
                <th>Format</th>
                <th>Publish date</th>
                <th>Comments</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p, i) => (
                <tr key={p.id} className={styles.gridRow} onClick={() => setOpenId(p.id)}>
                  <td className={styles.colNum}>{i + 1}</td>
                  <td>
                    <button type="button" className={styles.recordButton} onClick={(e) => (e.stopPropagation(), setOpenId(p.id))}>
                      <PostThumb image={p.image} format={p.format} size="sm" alt="" />
                      <span className={styles.recordText}>
                        <strong>{p.title}</strong>
                        <span>{p.caption || "No caption"}</span>
                      </span>
                    </button>
                  </td>
                  {!clientId && <td className={styles.cellMuted}>{p.clientName}</td>}
                  <td>
                    <StatusBadge status={p.status} />
                  </td>
                  <td>
                    <PlatformChips platforms={p.platforms} />
                  </td>
                  <td className={styles.cellMuted}>{p.format}</td>
                  <td className={styles.cellMuted}>{formatPublishDate(p.publishDate)}</td>
                  <td className={styles.cellMuted}>
                    <span className={styles.commentCount}>
                      <Icon name="message" size={13} strokeWidth={2} /> {p.comments.filter((c) => c.kind !== "sent").length}
                    </span>
                  </td>
                </tr>
              ))}
              <tr className={styles.addRow}>
                <td colSpan={clientId ? 7 : 8}>
                  <button type="button" onClick={() => setOpenId("new")}>
                    <Icon name="plus" size={14} strokeWidth={2.2} /> Add a graphic
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
          {shown.length === 0 && <EmptyState title="No graphics match" description="Try another client, status or search — or add a new graphic." />}
        </div>
      ) : (
        <div className={styles.board}>
          {postStatuses.map((s) => {
            const cards = shown.filter((p) => p.status === s);
            return (
              <section key={s} className={styles.column} aria-label={s}>
                <header className={styles.columnHead}>
                  <StatusBadge status={s} />
                  <span className={styles.columnCount}>{cards.length}</span>
                </header>
                <div className={styles.columnBody}>
                  {cards.map((p) => (
                    <button key={p.id} type="button" className={cx(styles.card, "u-lift")} onClick={() => setOpenId(p.id)}>
                      <PostThumb image={p.image} format={p.format} size="md" alt="" />
                      <span className={styles.cardBody}>
                        <strong className={styles.cardTitle}>{p.title}</strong>
                        {!clientId && <span className={styles.cardClient}>{p.clientName}</span>}
                        <span className={styles.cardMeta}>
                          <Icon name="calendar" size={12} strokeWidth={2} /> {formatPublishDate(p.publishDate)}
                        </span>
                        <PlatformChips platforms={p.platforms} />
                      </span>
                    </button>
                  ))}
                  {s === "Draft" && (
                    <button type="button" className={styles.addCard} onClick={() => setOpenId("new")}>
                      <Icon name="plus" size={14} strokeWidth={2.2} /> New graphic
                    </button>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {openId && (
        <PostEditorModal
          key={openId}
          open
          onClose={() => setOpenId(null)}
          post={open}
          clients={clients}
          defaultClientId={clientId ?? (client !== "all" ? client : undefined)}
        />
      )}
    </>
  );
}
