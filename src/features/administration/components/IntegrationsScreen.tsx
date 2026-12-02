import { PageHeader } from "@/components/layout/PageHeader";
import { getIntegrations } from "../api/get-administration";
import { IntegrationGrid } from "./IntegrationGrid";

/** Third-party apps connected to the workspace. */
export async function IntegrationsScreen() {
  const data = await getIntegrations();
  return (
    <>
      <PageHeader
        breadcrumb={["Account", "Integrations"]}
        title="Integrations"
        description="Connect your calendar, texting, payments and ad accounts so leads and activity flow in without copy-pasting."
      />
      <IntegrationGrid integrations={data.integrations} />
    </>
  );
}
