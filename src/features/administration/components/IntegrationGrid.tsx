"use client";

import { useState } from "react";
import { Toolbar, toolbarSearchClass } from "@/components/layout/Toolbar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { SearchField } from "@/components/ui/SearchField";
import { toneClass } from "@/components/ui/tone";
import { UnderlineTabs } from "@/components/ui/UnderlineTabs";
import { cx } from "@/utils/cx";
import type { Integration, IntegrationCategory } from "../types";
import styles from "./IntegrationGrid.module.scss";

type View = "all" | "connected" | IntegrationCategory;

const categories: IntegrationCategory[] = ["Calendar", "Communication", "Payments", "Marketing", "Productivity"];

/** Category tabs and integration cards; connecting is local state until OAuth is wired up. */
export function IntegrationGrid({ integrations }: { integrations: Integration[] }) {
  const [view, setView] = useState<View>("all");
  const [query, setQuery] = useState("");
  const [connected, setConnected] = useState(() => Object.fromEntries(integrations.map((i) => [i.id, i.connected])));

  const q = query.trim().toLowerCase();
  const shown = integrations.filter(
    (i) => (view === "all" || (view === "connected" ? connected[i.id] : i.category === view)) && (!q || `${i.name} ${i.description}`.toLowerCase().includes(q)),
  );
  const connectedCount = Object.values(connected).filter(Boolean).length;

  return (
    <>
      <UnderlineTabs
        ariaLabel="Integration categories"
        className="u-rise u-delay-2"
        value={view}
        onChange={setView}
        tabs={[
          { value: "all", label: "All", count: integrations.length },
          { value: "connected", label: "Connected", count: connectedCount, countStyle: "primary" },
          ...categories.map((c) => ({ value: c, label: c })),
        ]}
      />
      <Toolbar className="u-rise u-delay-2">
        <SearchField id="integration-search" label="Search integrations" placeholder="Search apps" value={query} onChange={(e) => setQuery(e.target.value)} className={toolbarSearchClass} />
      </Toolbar>
      {shown.length === 0 ? (
        <Card>
          <EmptyState title="No apps found" description="Try another category or search." />
        </Card>
      ) : (
        <div className={styles.grid}>
          {shown.map((app, i) => {
            const on = !!connected[app.id];
            return (
              <Card as="article" key={app.id} lift delayMs={180 + Math.min(i, 8) * 50} className={styles.card}>
                <div className={styles.head}>
                  <span className={cx(styles.mark, toneClass(app.tone))} aria-hidden="true">
                    {app.mark}
                  </span>
                  <span className={styles.titles}>
                    <h2 className={styles.name}>{app.name}</h2>
                    <span className={styles.category}>{app.category}</span>
                  </span>
                </div>
                <p className={styles.description}>{app.description}</p>
                <div className={styles.foot}>
                  <span className={cx(styles.status, on && styles.statusOn)}>{on ? (app.detail ?? "Connected") : "Not connected"}</span>
                  <Button
                    size="sm"
                    variant={on ? "outline" : "primary"}
                    onClick={() => setConnected((prev) => ({ ...prev, [app.id]: !on }))}
                    aria-label={`${on ? "Disconnect" : "Connect"} ${app.name}`}
                  >
                    {on ? "Disconnect" : "Connect"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
