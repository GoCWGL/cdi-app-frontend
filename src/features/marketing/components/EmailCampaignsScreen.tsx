import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { KpiGrid } from "@/components/ui/KpiGrid";
import { getEmailCampaigns } from "../api/get-marketing";
import { CampaignsWorkspace } from "./CampaignsWorkspace";

/** Newsletters and one-off email campaigns with engagement stats. */
export async function EmailCampaignsScreen() {
  const data = await getEmailCampaigns();
  return (
    <>
      <PageHeader
        breadcrumb={["Marketing & Automation", "Email Campaigns"]}
        title="Email Campaigns"
        description="Newsletters, launches and announcements to your contacts, with opens and clicks tracked back to each person."
        actions={
          <>
            <Button variant="glass" icon="users">
              Audiences
            </Button>
            <Button variant="primary" icon="plus" raised>
              New campaign
            </Button>
          </>
        }
      />
      <KpiGrid items={data.kpis} />
      <CampaignsWorkspace campaigns={data.campaigns} latest={data.latest} />
    </>
  );
}
