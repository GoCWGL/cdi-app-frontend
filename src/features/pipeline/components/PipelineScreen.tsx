import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { getPipeline } from "../api/get-pipeline";
import { PipelineSummaryTiles } from "./PipelineSummaryTiles";
import { PipelineWorkspace } from "./PipelineWorkspace";

/** Sales pipeline page. Server Component; the board itself is interactive. */
export async function PipelineScreen() {
  const pipeline = await getPipeline();
  const initialDeal = pipeline.deals.find((deal) => deal.name === "Quarterly advisory retainer") ?? pipeline.deals[0];

  return (
    <>
      <PageHeader
        breadcrumb={["CRM", "Sales Pipeline"]}
        title="Sales Pipeline"
        description="Track every opportunity from first inquiry to signed client. Stages are configurable per workspace."
        actions={
          <>
            <Button variant="glass" icon="pipeline" aria-haspopup="menu">
              {pipeline.name}
              <Icon name="chevronDown" size={14} strokeWidth={2} />
            </Button>
            <Button variant="primary" icon="plus" raised>
              Add deal
            </Button>
          </>
        }
      />
      <PipelineSummaryTiles summary={pipeline.summary} />
      <PipelineWorkspace stages={pipeline.stages} deals={pipeline.deals} initialDealId={initialDeal.id} />
    </>
  );
}
