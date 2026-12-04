import { formatPublishDate } from "@/features/social-posts/lib/post-meta";
import { getClientSocialPosts } from "@/features/social-posts/api/get-social-posts";
import type { DatedAnnouncement } from "../../types";
import { FROM, shortDate } from "./shared";

const excerpt = (text: string) => (text.length > 220 ? `${text.slice(0, 217)}…` : text);

/**
 * One announcement per thing Champion did on a client's social posts: each
 * time a post was sent for approval and each Champion comment.
 *
 * Starts unread, and counts as read once the client opened the post after it
 * or answered on the post after it (approve, disapprove or comment); "Mark as
 * read" is applied on top by getAnnouncements.
 */
export async function socialPostAnnouncements(clientId: string): Promise<DatedAnnouncement[]> {
  const posts = await getClientSocialPosts(clientId);
  const items: DatedAnnouncement[] = [];

  for (const post of posts) {
    const lastClientActivity = post.comments.filter((c) => c.role === "client").at(-1)?.at;
    for (const c of post.comments) {
      if (c.role !== "admin" || (c.kind !== "sent" && c.kind !== "comment")) continue;
      const handled = (post.clientSeenAt && post.clientSeenAt >= c.at) || (lastClientActivity && lastClientActivity >= c.at);
      const base = {
        id: `social-${post.id}-${c.id}`,
        category: "Social post" as const,
        date: shortDate(c.at),
        link: { route: "socialPosts" as const, postId: post.id },
        pinned: false,
        unread: !handled,
        from: FROM,
      };
      items.push({
        at: c.at,
        announcement: c.kind === "sent"
          ? {
              ...base,
              title: `Ready for your approval: “${post.title}”`,
              body: `${/^[aeiou]/i.test(post.format) ? "An" : "A"} ${post.format.toLowerCase()} post for ${post.platforms.join(" and ")}, scheduled for ${formatPublishDate(post.publishDate)}. Open it to approve or disapprove, or leave a comment.`,
              cta: "Review post",
            }
          : {
              ...base,
              title: `New comment on “${post.title}”`,
              body: `${c.authorName} commented: “${excerpt(c.text)}”`,
              cta: "View post",
            },
      });
    }
  }

  return items;
}
