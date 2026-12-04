import { PageHeader } from "@/components/layout/PageHeader";
import type { PortalAccess } from "@/features/clients";
import { getClientSocialPosts } from "../api/get-social-posts";
import { PortalSocialBoard } from "./PortalSocialBoard";

/** Client portal: review, approve or not approve, and comment on social posts. */
export async function PortalSocialPostsScreen({ access, openPostId }: { access: PortalAccess; /** From ?post= (an announcement link). */ openPostId?: string }) {
  const posts = await getClientSocialPosts(access.account.id);
  const waiting = posts.filter((p) => p.status === "Pending approval").length;
  return (
    <>
      <PageHeader
        title="Social Posts"
        description={
          waiting
            ? `${waiting} post${waiting === 1 ? "" : "s"} waiting for your approval. Open a card to approve it or tell us what to change.`
            : "Posts Champion prepares for your social channels. Open a card to see it, approve it or leave a comment."
        }
      />
      <PortalSocialBoard posts={posts} accountName={access.account.displayName} canRespond={!access.isAdminView} initialOpenId={posts.some((p) => p.id === openPostId) ? openPostId : undefined} />
    </>
  );
}
