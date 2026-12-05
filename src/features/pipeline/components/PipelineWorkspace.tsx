"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Dot } from "@/components/ui/Dot";
import { FilterButton } from "@/components/ui/FilterButton";
import { SearchField } from "@/components/ui/SearchField";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Table } from "@/components/ui/Table";
import { formatCurrency } from "@/utils/format/currency";
import type { Deal, Stage } from "../types";
import { DealCard } from "./DealCard";
import { DealDetails } from "./DealDetails";
import styles from "./PipelineWorkspace.module.scss";

type View = "board" | "list";

const viewOptions = [
  { value: "board", label: "Board" },
  { value: "list", label: "List" },
] as const;

const filters = ["Owner: Anyone", "Close date", "Deal type"];

type PipelineWorkspaceProps = {
  stages: Stage[];
  deals: Deal[];
  /** Deal to show in the details panel first; none when there are no deals. */
  initialDealId?: string;
};

/** Board / list of deals with a details panel for the selected deal. */
export function PipelineWorkspace({ stages, deals, initialDealId }: PipelineWorkspaceProps) {
  const [view, setView] = useState<View>("board");
  const [selectedId, setSelectedId] = useState(initialDealId);

  const selected = deals.find((deal) => deal.id === selectedId) ?? deals[0];
  const stageById = new Map(stages.map((stage) => [stage.id, stage]));

  return (
    <>
      <section className={`${styles.toolbar} u-rise u-delay-2`}>
        <SegmentedControl ariaLabel="View" options={viewOptions} value={view} onChange={setView} />
        <SearchField id="deal-search" label="Search deals" placeholder="Search deals" className={styles.search} />
        {filters.map((filter) => (
          <FilterButton key={filter} label={filter} />
        ))}
      </section>

      <div className={styles.layout}>
        <div className={styles.main}>
          {view === "board" ? (
            <div className={styles.boardScroll}>
              <div className={styles.board}>
                {stages.map((stage, ci) => {
                  const stageDeals = deals.filter((deal) => deal.stageId === stage.id);
                  const total = stageDeals.reduce((sum, deal) => sum + deal.value, 0);
                  return (
                    <section key={stage.id} aria-label={stage.name} className={`${styles.column} u-rise`} style={{ animationDelay: `${250 + ci * 90}ms` }}>
                      <div className={styles.columnHead}>
                        <Dot tone={stage.tone} />
                        <h2 className={styles.columnTitle}>{stage.name}</h2>
                        <span className={styles.columnCount}>{stageDeals.length}</span>
                      </div>
                      <span className={styles.columnTotal}>{formatCurrency(total)} total</span>
                      {stageDeals.map((deal, di) => (
                        <DealCard
                          key={deal.id}
                          deal={deal}
                          selected={deal.id === selected.id}
                          onSelect={() => setSelectedId(deal.id)}
                          delayMs={380 + ci * 90 + di * 70}
                        />
                      ))}
                      <button type="button" className={styles.addDeal}>
                        + Add deal
                      </button>
                    </section>
                  );
                })}
              </div>
            </div>
          ) : (
            <Card padding="xs">
              <Table minWidth={720}>
                <thead>
                  <tr>
                    <th>Deal</th>
                    <th>Stage</th>
                    <th>Value</th>
                    <th>Expected close</th>
                    <th>Owner</th>
                  </tr>
                </thead>
                <tbody>
                  {deals.map((deal) => (
                    <tr key={deal.id}>
                      <td>
                        <button type="button" onClick={() => setSelectedId(deal.id)} className={styles.dealLink}>
                          {deal.name}
                        </button>
                        <div className={styles.subtle}>{deal.contact}</div>
                      </td>
                      <td>{stageById.get(deal.stageId)?.name}</td>
                      <td className={styles.strong}>{formatCurrency(deal.value)}</td>
                      <td className={styles.muted}>{deal.closeDate}</td>
                      <td className={styles.muted}>
                        <span className={styles.owner}>
                          <Avatar name={deal.owner.name} initials={deal.owner.initials} tone={deal.owner.tone} size="xs" />
                          {deal.owner.name}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card>
          )}
        </div>

        {selected && <DealDetails key={selected.id} deal={selected} stage={stageById.get(selected.stageId) ?? stages[0]} />}
      </div>
    </>
  );
}
