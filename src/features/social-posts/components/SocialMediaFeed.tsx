"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import type { Tone } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import { deleteSocialMediaPost, retrySocialDelivery } from "../actions/social-media";
import { formatStamp, mediaSrc, platformTone } from "../lib/post-meta";
import type { DeliveryStatus, SocialAccount, SocialDelivery, SocialMediaPost } from "../types";
import { SocialMediaComposer } from "./SocialMediaComposer";
import styles from "./SocialMedia.module.scss";

type Props = {
  posts: SocialMediaPost[];
  /** The client's connected accounts: posts can only target these. */
  accounts: SocialAccount[];
  clientId: string;
  accountName: string;
  /** An admin viewing the client's portal: can post, edit, retry and delete. */
  canPost: boolean;
  accountsHref: string;
};

const deliveryTone: Record<DeliveryStatus, Tone> = { Scheduled: "warning", Publishing: "info", Processing: "info", Published: "success", Failed: "danger" };
const deliveryLabel: Record<DeliveryStatus, string> = { Scheduled: "Scheduled", Publishing: "Publishing…", Processing: "Processing…", Published: "Published", Failed: "Failed" };

/** One badge for the whole post: the least finished platform wins. */
function overall(deliveries: SocialDelivery[]): { tone: Tone; label: string } {
  const has = (s: DeliveryStatus) => deliveries.some((d) => d.status === s);
  if (has("Failed")) return { tone: "danger", label: "Needs attention" };
  if (has("Publishing") || has("Processing")) return { tone: "info", label: "Publishing" };
  if (has("Scheduled")) return { tone: "warning", label: deliveries.every((d) => d.status === "Scheduled") ? "Scheduled" : "Partly published" };
  return { tone: "success", label: "Published" };
}

const inFlight = (p: SocialMediaPost, now: number) =>
  p.deliveries.some((d) => d.status === "Publishing" || d.status === "Processing" || (d.status === "Scheduled" && Date.parse(p.publishAt) <= now));

/** The client's social media posts as a feed, with a composer for the Champion team. */
export function SocialMediaFeed({ posts, accounts, clientId, accountName, canPost, accountsHref }: Props) {
  const router = useRouter();
  /** Open composer: a post id, "new", or null. */
  const [editing, setEditing] = useState<string | null>(null);
  const editingPost = editing && editing !== "new" ? posts.find((p) => p.id === editing) : undefined;
  const handleOf = new Map(accounts.map((a) => [a.platform, a]));
  const usable = accounts.some((a) => a.status === "Connected");
  const needsReconnect = accounts.filter((a) => a.status === "Reconnect needed");

  // While something is going out, check back every few seconds for the live links.
  useEffect(() => {
    if (!posts.some((p) => inFlight(p, Date.now()))) return;
    const timer = window.setInterval(() => router.refresh(), 8000);
    return () => window.clearInterval(timer);
  }, [posts, router]);

  return (
    <>
      {needsReconnect.length > 0 && (
        <section className={cx(styles.notice, "u-rise u-delay-2")}>
          <Icon name="alert" size={16} strokeWidth={2.2} />
          <span>
            {needsReconnect.map((a) => a.platform).join(" and ")} {needsReconnect.length === 1 ? "needs" : "need"} to be reconnected before Champion can publish there.
          </span>
          <Link href={accountsHref} className={styles.noticeLink}>
            Reconnect →
          </Link>
        </section>
      )}
      {!usable ? (
        needsReconnect.length === 0 && (
          <section className={cx(styles.notice, "u-rise u-delay-2")}>
            <Icon name="link" size={16} strokeWidth={2.2} />
            <span>{canPost ? "This client hasn’t connected any social accounts yet. Connect them so you can publish." : "Connect your social accounts so Champion can publish for you."}</span>
            <Link href={accountsHref} className={styles.noticeLink}>
              Connect accounts →
            </Link>
          </section>
        )
      ) : (
        canPost && (
          <button type="button" className={cx(styles.composeBar, "u-rise u-delay-2")} onClick={() => setEditing("new")}>
            <Avatar name={accountName} size="sm" tone="pink" />
            <span className={styles.composePrompt}>Publish an image, video or update to {accountName}’s social media…</span>
            <span className={styles.composeAction}>
              <Icon name="send" size={14} strokeWidth={2.2} /> New post
            </span>
          </button>
        )
      )}

      {posts.length === 0 ? (
        <EmptyState
          title="No posts yet"
          description={canPost ? "Publish the first piece of content for this client. They’ll see it here right away." : "When Champion publishes on your social channels, you’ll see it here."}
        />
      ) : (
        <ul className={cx(styles.feed, "u-rise u-delay-3")}>
          {posts.map((p) => (
            <PostCard key={p.id} post={p} accountName={accountName} canPost={canPost} handleOf={handleOf} onEdit={() => setEditing(p.id)} />
          ))}
        </ul>
      )}

      {canPost && editing && (
        <SocialMediaComposer key={editing} clientId={clientId} accountName={accountName} accounts={accounts} post={editingPost} onClose={() => setEditing(null)} />
      )}
    </>
  );
}

type CardProps = { post: SocialMediaPost; accountName: string; canPost: boolean; handleOf: Map<string, SocialAccount>; onEdit: () => void };

function PostCard({ post: p, accountName, canPost, handleOf, onEdit }: CardProps) {
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [pending, startTransition] = useTransition();
  const status = overall(p.deliveries);
  // Editable until any platform has started publishing it.
  const editable = p.deliveries.every((d) => d.status === "Scheduled");

  const retry = (platform: string) =>
    startTransition(async () => {
      const res = await retrySocialDelivery(p.id, platform);
      setError(res.ok ? null : res.error);
    });

  const remove = () => {
    if (!confirm) return setConfirm(true);
    startTransition(async () => {
      const res = await deleteSocialMediaPost(p.id);
      if (!res.ok) return setError(res.error);
    });
  };

  return (
    <li className={styles.card}>
      <header className={styles.head}>
        <Avatar name={accountName} size="sm" tone="pink" />
        <span className={styles.who}>
          <strong>{accountName}</strong>
          <span>
            <Icon name="calendar" size={12} strokeWidth={2} /> {formatStamp(p.publishAt)} · by {p.authorName}
          </span>
        </span>
        <Badge tone={status.tone} size="sm">
          {status.label}
        </Badge>
      </header>
      {p.media?.kind === "Video" ? (
        <video className={styles.media} src={mediaSrc(p)} controls playsInline preload="metadata" />
      ) : p.media ? (
        // eslint-disable-next-line @next/next/no-img-element -- served by our own proxy route
        <img className={styles.media} src={mediaSrc(p)} alt="" loading="lazy" />
      ) : null}
      <div className={styles.body}>
        {p.caption && <p className={styles.caption}>{p.caption}</p>}
        <ul className={styles.deliveries}>
          {p.deliveries.map((d) => {
            const account = handleOf.get(d.platform);
            return (
              <li key={d.platform} className={styles.delivery}>
                <Badge tone={platformTone[d.platform]} variant="tag" size="sm">
                  {d.platform}
                  {account ? ` · ${account.handle || account.name}` : ""}
                </Badge>
                <Badge tone={deliveryTone[d.status]} size="sm">
                  {deliveryLabel[d.status]}
                </Badge>
                {d.status === "Published" && d.url && (
                  <a href={d.url} target="_blank" rel="noopener noreferrer nofollow" className={styles.link}>
                    View on {d.platform} <Icon name="externalLink" size={12} strokeWidth={2.2} />
                  </a>
                )}
                {d.status === "Failed" && canPost && (
                  <Button size="sm" icon="refresh" onClick={() => retry(d.platform)} disabled={pending}>
                    Retry
                  </Button>
                )}
                {d.status === "Failed" && d.error && <p className={styles.deliveryError}>{d.error}</p>}
              </li>
            );
          })}
        </ul>
        {canPost && (
          <div className={styles.foot}>
            <span className={styles.accountSub}>{editable ? "" : "Deleting removes it from the portal only; what’s live stays on the platforms."}</span>
            <span className={styles.actions}>
              {editable ? (
                <Button size="sm" icon="edit" onClick={onEdit}>
                  Edit
                </Button>
              ) : (
                <Button size="sm" variant={confirm ? "danger" : "outline"} icon="trash" onClick={remove} disabled={pending}>
                  {confirm ? "Confirm delete" : "Delete"}
                </Button>
              )}
            </span>
          </div>
        )}
        {error && (
          <p className={styles.accountError} role="alert">
            {error}
          </p>
        )}
      </div>
    </li>
  );
}
