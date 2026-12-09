import { PageHeader } from "@/components/layout/PageHeader";
import { portalRoutes } from "@/config/routes";
import type { PortalAccess } from "@/features/clients";
import { getClientSocialMedia, getSocialAccounts } from "../api/get-social-media";
import { SocialMediaFeed } from "./SocialMediaFeed";

/** Portal: what Champion published on the client's social accounts. An admin viewing the portal publishes from here. */
export async function SocialMediaScreen({ access }: { access: PortalAccess }) {
  const [posts, accounts] = await Promise.all([getClientSocialMedia(access.account.id), getSocialAccounts(access.account.id)]);
  return (
    <>
      <PageHeader
        title="Social Media"
        description={
          access.isAdminView
            ? `Every post on ${access.account.businessName}’s connected accounts. Add a new one now or on a schedule; they see every post here too.`
            : "Everything Champion has published, or scheduled, on your connected social accounts."
        }
      />
      <SocialMediaFeed
        posts={posts}
        accounts={accounts}
        clientId={access.account.id}
        accountName={access.account.displayName}
        canPost={access.isAdminView}
        accountsHref={portalRoutes(access.scope.basePath).socialAccounts}
      />
    </>
  );
}
