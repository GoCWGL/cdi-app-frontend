import { PageHeader } from "@/components/layout/PageHeader";
import type { PortalAccess } from "@/features/clients";
import { getClientSocialPosts } from "../api/get-social-posts";
import { NewGraphicButton } from "./NewGraphicButton";
import { PortalSocialBoard } from "./PortalSocialBoard";

/** Client portal: review, approve or not approve, and comment on the graphics Champion designs. */
export async function PortalSocialPostsScreen({ access, openPostId }: { access: PortalAccess; /** From ?post= (an announcement link). */ openPostId?: string }) {
  const posts = await getClientSocialPosts(access.account.id);
  const waiting = posts.filter((p) => p.status === "Pending approval").length;
  return (
    <>
      <PageHeader
        title="Graphics Approval"
        description={
          waiting
            ? `${waiting} graphic${waiting === 1 ? "" : "s"} waiting for your approval. Open a card to approve it or tell us what to change.`
            : "Graphics Champion designs for you. Open a card to see it, approve it or leave a comment."
        }
        actions={access.isAdminView ? <NewGraphicButton clientId={access.account.id} clientName={access.account.businessName} /> : undefined}
      />
      <PortalSocialBoard posts={posts} accountName={access.account.displayName} canRespond={!access.isAdminView} initialOpenId={posts.some((p) => p.id === openPostId) ? openPostId : undefined} />
    </>
  );
}
