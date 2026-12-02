"use client";

import { useState } from "react";
import { Toolbar, toolbarSearchClass } from "@/components/layout/Toolbar";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { SelectField } from "@/components/ui/Field";
import { SearchField } from "@/components/ui/SearchField";
import { ALL_CLIENTS } from "@/features/operations/types";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { toneClass } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import { mediaKindMeta } from "../lib/media-meta";
import type { MediaKind, MediaLibraryData } from "../types";
import styles from "./MediaBrowser.module.scss";

type Filter = "all" | MediaKind;

const kindMeta = mediaKindMeta;

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "Image", label: "Images" },
  { value: "Video", label: "Videos" },
  { value: "Document", label: "Docs" },
  { value: "Audio", label: "Audio" },
];

const ANY = "any";
const INTERNAL = "internal";

type MediaBrowserProps = MediaLibraryData & {
  /** Every client, for the client filter. */
  clients: { id: string; name: string }[];
};

/** Storage summary, folders and an asset grid filterable by type, folder and client. */
export function MediaBrowser({ storage, folders, assets, clients }: MediaBrowserProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [folder, setFolder] = useState<string | null>(null);
  const [client, setClient] = useState(ANY);

  const clientOptions = [
    { value: ANY, label: "All clients" },
    ...clients.map((c) => ({ value: c.id, label: c.name })),
    { value: ALL_CLIENTS, label: "Shared with every client" },
    { value: INTERNAL, label: "Internal only" },
  ];
  // A client's filter includes shared files, since those are on their portal too.
  const forClient = (clientId: string | null) =>
    client === ANY ||
    (client === INTERNAL ? clientId === null : client === ALL_CLIENTS ? clientId === ALL_CLIENTS : clientId === client || clientId === ALL_CLIENTS);

  const q = query.trim().toLowerCase();
  const shown = assets.filter(
    (a) =>
      (filter === "all" || a.kind === filter) &&
      (!folder || a.folder === folder) &&
      forClient(a.clientId) &&
      (!q || `${a.name} ${a.client}`.toLowerCase().includes(q)),
  );
  const usedPct = Math.round((storage.usedGb / storage.totalGb) * 100);

  return (
    <>
      <div className={styles.top}>
        <Card className={`${styles.storage} u-rise u-delay-2`}>
          <CardHeader title="Storage" subtitle={`${storage.usedGb} GB of ${storage.totalGb} GB used`} aside={<span className={styles.pct}>{usedPct}%</span>} />
          <div className={styles.stacked} role="img" aria-label={`Storage used: ${storage.breakdown.map((b) => `${b.kind} ${b.gb} GB`).join(", ")}`}>
            {storage.breakdown.map((b) => (
              <span key={b.kind} style={{ width: `${(b.gb / storage.totalGb) * 100}%`, background: kindMeta[b.kind].color }} />
            ))}
          </div>
          <ul className={styles.legend}>
            {storage.breakdown.map((b) => (
              <li key={b.kind}>
                <span className={styles.swatch} style={{ background: kindMeta[b.kind].color }} />
                {b.kind}s <strong>{b.gb} GB</strong>
              </li>
            ))}
          </ul>
        </Card>

        <div className={styles.folders}>
          {folders.map((f, i) => {
            const on = folder === f.name;
            return (
              <button
                key={f.name}
                type="button"
                aria-pressed={on}
                onClick={() => setFolder(on ? null : f.name)}
                className={cx(styles.folder, on && styles.folderOn, "u-rise u-lift")}
                style={{ animationDelay: `${180 + i * 60}ms` }}
              >
                <span className={cx(styles.folderIcon, toneClass(f.tone))}>
                  <Icon name="folder" size={18} strokeWidth={2} />
                </span>
                <span className={styles.folderName}>{f.name}</span>
                <span className={styles.folderCount}>{f.count} files</span>
              </button>
            );
          })}
        </div>
      </div>

      <Toolbar
        className="u-rise u-delay-3"
        end={<SegmentedControl ariaLabel="File type" options={filters} value={filter} onChange={setFilter} size="sm" />}
      >
        <SearchField id="media-search" label="Search files" placeholder="Search files or clients" value={query} onChange={(e) => setQuery(e.target.value)} className={toolbarSearchClass} />
        <SelectField id="media-client" label="Client" labelStyle="compact" options={clientOptions} value={client} onChange={(e) => setClient(e.target.value)} />
        {folder && (
          <button type="button" className={styles.chip} onClick={() => setFolder(null)}>
            {folder} <span aria-hidden="true">×</span>
            <span className="sr-only">Clear folder filter</span>
          </button>
        )}
      </Toolbar>

      {shown.length === 0 ? (
        <Card>
          <EmptyState title="No files match" description="Try a different search, type or folder." />
        </Card>
      ) : (
        <ul className={styles.grid}>
          {shown.map((asset, i) => {
            const meta = kindMeta[asset.kind];
            return (
              <li key={asset.id} className={cx(styles.asset, "u-rise u-lift")} style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
                <div className={cx(styles.thumb, toneClass(meta.tone))}>
                  <IconTile icon={meta.icon} tone={meta.tone} size="lg" variant="solid" />
                  <span className={styles.kind}>{asset.kind}</span>
                </div>
                <div className={styles.assetBody}>
                  <span className={styles.assetName} title={asset.name}>
                    {asset.name}
                  </span>
                  <span className={styles.assetMeta} title={asset.client}>
                    {asset.client}
                  </span>
                  <span className={styles.assetMeta}>
                    {asset.size} · {asset.added}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
