import { getEmailCampaigns } from "../api/get-marketing";
import { CampaignsWorkspace } from "./CampaignsWorkspace";

/** Email campaigns: design, test, send and schedule emails to contacts. */
export async function EmailCampaignsScreen() {
  return <CampaignsWorkspace {...await getEmailCampaigns()} />;
}
