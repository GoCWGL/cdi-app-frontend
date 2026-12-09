"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormFooter } from "@/components/ui/FormSection";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Table } from "@/components/ui/Table";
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

type Overall = "Published" | "Scheduled" | "Publishing" | "Partly published" | "Needs attention";
const overallTone: Record<Overall, Tone> = { Published: "success", Scheduled: "warning", Publishing: "info", "Partly published": "warning", "Needs attention": "danger" };

/** One status for the whole post: the least finished platform wins. */
function overall(deliveries: SocialDelivery[]): Overall {
  const has = (s: DeliveryStatus) => deliveries.some((d) => d.status === s);
  if (has("Failed")) return "Needs attention";
  if (has("Publishing") || has("Processing")) return "Publishing";
  if (has("Scheduled")) return deliveries.every((d) => d.status === "Scheduled") ? "Scheduled" : "Partly published";
  return "Published";
}

type Filter = "all" | "published" | "scheduled" | "attention";
const matches: Record<Filter, (s: Overall) => boolean> = {
  all: () => true,
  published: (s) => s === "Published" || s === "Partly published",
  scheduled: (s) => s === "Scheduled" || s === "Publishing",
  attention: (s) => s === "Needs attention",
};

const inFlight = (p: SocialMediaPost, now: number) =>
  p.deliveries.some((d) => d.status === "Publishing" || d.status === "Processing" || (d.status === "Scheduled" && Date.parse(p.publishAt) <= now));

/** Editable until any platform has started publishing it. */
const isEditable = (p: SocialMediaPost) => p.deliveries.every((d) => d.status === "Scheduled");

/** Every post on the client's social accounts as a list; the Champion team adds posts from a popup. */
export function SocialMediaFeed({ posts, accounts, clientId, accountName, canPost, accountsHref }: Props) {
  const router = useRouter();
  /** Open composer: a post id, "new", or null. */
  const [editing, setEditing] = useState<string | null>(null);
  /** The post open in the view popup. */
  const [viewing, setViewing] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [done, setDone] = useState<string | null>(null);
  const editingPost = editing && editing !== "new" ? posts.find((p) => p.id === editing) : undefined;
  const viewingPost = viewing ? posts.find((p) => p.id === viewing) : undefined;
  const handleOf = new Map(accounts.map((a) => [a.platform, a]));
  const usable = accounts.some((a) => a.status === "Connected");
  const needsReconnect = accounts.filter((a) => a.status === "Reconnect needed");
  const shown = posts.filter((p) => matches[filter](overall(p.deliveries)));

  // While something is going out, check back every few seconds for the live links.
  useEffect(() => {
    if (!posts.some((p) => inFlight(p, Date.now()))) return;
    const timer = window.setInterval(() => router.refresh(), 8000);
    return () => window.clearInterval(timer);
  }, [posts, router]);

  const closeComposer = (message?: string) => {
    setEditing(null);
    if (message) setDone(message);
  };

  return (
    <>
      {done && (
        <section className={cx(styles.banner, styles.bannerSuccess)} role="status">
          <Icon name="checkCircle" size={16} strokeWidth={2.2} />
          <span>{done}</span>
          <button type="button" className={styles.bannerClose} aria-label="Dismiss" onClick={() => setDone(null)}>
            <Icon name="close" size={14} strokeWidth={2.2} />
          </button>
        </section>
      )}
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
      {!usable && needsReconnect.length === 0 && (
        <section className={cx(styles.notice, "u-rise u-delay-2")}>
          <Icon name="link" size={16} strokeWidth={2.2} />
          <span>
            {canPost
              ? `${accountName} hasn’t connected any social accounts yet. Champion can only post to accounts they connect.`
              : "Connect your social accounts so Champion can publish for you."}
          </span>
          <Link href={accountsHref} className={styles.noticeLink}>
            Connect accounts →
          </Link>
        </section>
      )}

      <Card padding="none" className={cx(styles.listCard, "u-rise u-delay-3")}>
        <div className={styles.listHead}>
          <h2 className={styles.listTitle}>
            All posts <span className={styles.listCount}>{posts.length}</span>
          </h2>
          {posts.length > 0 && (
            <SegmentedControl<Filter>
              ariaLabel="Show posts"
              variant="muted"
              size="sm"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All" },
                { value: "published", label: "Published" },
                { value: "scheduled", label: "Scheduled" },
                { value: "attention", label: "Needs attention" },
              ]}
            />
          )}
          {canPost && (
            <Button variant="primary" icon="plus" onClick={() => setEditing("new")} className={styles.listAction}>
              New post
            </Button>
          )}
        </div>

        {shown.length === 0 ? (
          <EmptyState
            title={posts.length === 0 ? "No posts yet" : "No posts match"}
            description={
              posts.length > 0
                ? "Try another filter to see the rest."
                : canPost
                  ? `Click New post to publish the first piece of content to ${accountName}’s accounts.`
                  : "When Champion publishes on your social channels, you’ll see it here."
            }
          />
        ) : (
          <Table minWidth={760} density="compact">
            <thead>
              <tr>
                <th>Post</th>
                <th>Accounts</th>
                <th>Publish date</th>
                <th>Status</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => {
                const status = overall(p.deliveries);
                return (
                  <tr key={p.id} className={styles.row} onClick={() => setViewing(p.id)}>
                    <td>
                      <span className={styles.postCell}>
                        <Thumb post={p} />
                        <span className={styles.postText}>
                          <span className={styles.postCaption}>{p.caption || <em>No caption</em>}</span>
                          <span className={styles.postMeta}>by {p.authorName}</span>
                        </span>
                      </span>
                    </td>
                    <td>
                      <span className={styles.targets}>
                        {p.deliveries.map((d) => (
                          <Badge key={d.platform} tone={deliveryTone[d.status] === "danger" ? "danger" : platformTone[d.platform]} variant="tag" size="sm">
                            {d.platform}
                          </Badge>
                        ))}
                      </span>
                    </td>
                    <td className={styles.when}>{formatStamp(p.publishAt)}</td>
                    <td>
                      <Badge tone={overallTone[status]} size="sm">
                        {status}
                      </Badge>
                    </td>
                    <td className={styles.rowActions} onClick={(e) => e.stopPropagation()}>
                      <Button size="sm" icon="eye" onClick={() => setViewing(p.id)}>
                        View
                      </Button>
                      {canPost && isEditable(p) && (
                        <Button size="sm" icon="edit" onClick={() => setEditing(p.id)}>
                          Edit
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Card>

      {viewingPost && (
        <PostViewModal
          key={viewingPost.id}
          post={viewingPost}
          accountName={accountName}
          canPost={canPost}
          handleOf={handleOf}
          onClose={() => setViewing(null)}
          onEdit={() => (setViewing(null), setEditing(viewingPost.id))}
          onDeleted={() => (setViewing(null), setDone("Post removed from the portal."))}
        />
      )}

      {canPost && editing && (
        <SocialMediaComposer
          key={editing}
          clientId={clientId}
          accountName={accountName}
          accounts={accounts}
          accountsHref={accountsHref}
          post={editingPost}
          onClose={closeComposer}
        />
      )}
    </>
  );
}

function Thumb({ post: p }: { post: SocialMediaPost }) {
  if (p.media?.kind === "Video")
    return (
      <span className={styles.thumb}>
        <video src={mediaSrc(p)} preload="metadata" muted playsInline />
        <Icon name="video" size={14} strokeWidth={2.2} className={styles.thumbBadge} />
      </span>
    );
  if (p.media)
    return (
      <span className={styles.thumb}>
        {/* eslint-disable-next-line @next/next/no-img-element -- served by our own proxy route */}
        <img src={mediaSrc(p)} alt="" loading="lazy" />
      </span>
    );
  return (
    <span className={cx(styles.thumb, styles.thumbEmpty)}>
      <Icon name="file" size={16} strokeWidth={2} />
    </span>
  );
}

type ViewProps = {
  post: SocialMediaPost;
  accountName: string;
  canPost: boolean;
  handleOf: Map<string, SocialAccount>;
  onClose: () => void;
  onEdit: () => void;
  onDeleted: () => void;
};

/** The whole post: its image or video, caption, and where each platform's copy is. */
function PostViewModal({ post: p, accountName, canPost, handleOf, onClose, onEdit, onDeleted }: ViewProps) {
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [pending, startTransition] = useTransition();
  const status = overall(p.deliveries);
  const editable = isEditable(p);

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
      onDeleted();
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Social media post"
      description={`${formatStamp(p.publishAt)} · by ${p.authorName} · ${accountName}`}
      icon={<IconTile icon="send" tone="primary" size="lg" variant="solid" />}
      footer={
        <FormFooter status={error ? { tone: "error", content: error } : null} note={canPost && !editable ? "Deleting removes it from the portal only; what’s live stays on the platforms." : undefined}>
          {canPost && (
            <Button variant={confirm ? "danger" : "outline"} icon="trash" onClick={remove} disabled={pending}>
              {confirm ? "Confirm delete" : "Delete"}
            </Button>
          )}
          {canPost && editable && (
            <Button icon="edit" onClick={onEdit}>
              Edit
            </Button>
          )}
          <Button variant="primary" onClick={onClose}>
            Close
          </Button>
        </FormFooter>
      }
    >
      <div className={styles.view}>
        <Badge tone={overallTone[status]} size="sm">
          {status}
        </Badge>
        {p.media?.kind === "Video" ? (
          <video className={styles.viewMedia} src={mediaSrc(p)} controls playsInline preload="metadata" />
        ) : p.media ? (
          // eslint-disable-next-line @next/next/no-img-element -- served by our own proxy route
          <img className={styles.viewMedia} src={mediaSrc(p)} alt="" />
        ) : null}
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
      </div>
    </Modal>
  );
}
