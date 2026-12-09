import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import type { IconName } from "@/assets/icons/paths";
import { cx } from "@/utils/cx";
import { formatPublishDate, formatStamp, platformTone, statusIcon, statusTone } from "../lib/post-meta";
import type { PostComment, PostFormat, PostStatus, SocialPlatform } from "../types";
import styles from "./SocialPosts.module.scss";
import { ZoomableImage } from "./ZoomableImage";

const formatIcon: Record<PostFormat, IconName> = {
  Image: "image",
  Carousel: "layers",
  Reel: "video",
  Story: "smartphone",
  Text: "message",
};

export function StatusBadge({ status, size = "sm" }: { status: PostStatus; size?: "sm" | "md" }) {
  return (
    <Badge tone={statusTone[status]} size={size}>
      <span className={styles.badgeInner}>
        <Icon name={statusIcon[status]} size={12} strokeWidth={2.2} />
        {status}
      </span>
    </Badge>
  );
}

export function PlatformChips({ platforms }: { platforms: readonly SocialPlatform[] }) {
  return (
    <span className={styles.chips}>
      {platforms.map((p) => (
        <Badge key={p} tone={platformTone[p]} variant="tag" size="sm">
          {p}
        </Badge>
      ))}
    </span>
  );
}

/** The creative, or a placeholder showing the format when there's no image yet. */
export function PostThumb({ image, format, size = "md", alt }: { image: string | null; format: PostFormat; size?: "sm" | "md" | "lg"; alt: string }) {
  return (
    <span className={cx(styles.thumb, styles[`thumb-${size}`])}>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- data: URL creative
        <img src={image} alt={alt} />
      ) : (
        <span className={styles.thumbEmpty}>
          <IconTile icon={formatIcon[format]} tone="neutral" size={size === "sm" ? "sm" : "md"} />
          {size !== "sm" && <span>{format}</span>}
        </span>
      )}
    </span>
  );
}

/** How the post will look in a feed. */
export function PostPreview({
  accountName,
  title,
  caption,
  image,
  format,
  platforms,
  publishDate,
}: {
  accountName: string;
  title: string;
  caption: string;
  image: string | null;
  format: PostFormat;
  platforms: readonly SocialPlatform[];
  publishDate: string;
}) {
  return (
    <article className={styles.preview} aria-label="Post preview">
      <header className={styles.previewHead}>
        <Avatar name={accountName} size="sm" tone="pink" />
        <span className={styles.previewWho}>
          <strong>{accountName}</strong>
          <span>
            <Icon name="calendar" size={12} strokeWidth={2} /> {formatPublishDate(publishDate)} · {format}
          </span>
        </span>
      </header>
      {image ? (
        <ZoomableImage src={image} alt={title || "Post image"}>
          <PostThumb image={image} format={format} size="lg" alt={title || "Post image"} />
        </ZoomableImage>
      ) : (
        <PostThumb image={image} format={format} size="lg" alt={title || "Post image"} />
      )}
      <div className={styles.previewBody}>
        <p className={styles.caption}>{caption || <span className={styles.muted}>No caption yet.</span>}</p>
        <PlatformChips platforms={platforms} />
      </div>
    </article>
  );
}

const kindLabel: Record<PostComment["kind"], string> = {
  comment: "commented",
  approved: "approved this post",
  "not-approved": "disapproved this post",
  sent: "sent this for approval",
};

const kindIcon: Record<PostComment["kind"], IconName> = {
  comment: "message",
  approved: "checkCircle",
  "not-approved": "alert",
  sent: "send",
};

/** Activity and comments on a post, oldest first. */
export function CommentThread({ comments, newIds }: { comments: readonly PostComment[]; /** Champion comments to highlight as new. */ newIds?: ReadonlySet<string> }) {
  if (comments.length === 0) return <p className={styles.threadEmpty}>No comments yet.</p>;
  return (
    <ol className={styles.thread}>
      {comments.map((c) => (
        <li key={c.id} className={cx(styles.comment, styles[`comment-${c.kind}`], newIds?.has(c.id) && styles.commentNew)}>
          <span className={styles.commentIcon} aria-hidden="true">
            <Icon name={kindIcon[c.kind]} size={13} strokeWidth={2.2} />
          </span>
          <div className={styles.commentBody}>
            <p className={styles.commentMeta}>
              <strong>{c.authorName}</strong> {c.role === "admin" && <span className={styles.roleTag}>Champion</span>} {kindLabel[c.kind]}
              <time dateTime={c.at}> · {formatStamp(c.at)}</time>
              {newIds?.has(c.id) && <span className={styles.newPill}>New</span>}
            </p>
            {c.text && c.kind !== "sent" && <p className={styles.commentText}>{c.text}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
