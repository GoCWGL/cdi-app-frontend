"use client";

import { useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { cx } from "@/utils/cx";
import { formatPublishDate, newAdminComments } from "../lib/post-meta";
import type { PostStatus, SocialPost } from "../types";
import { PlatformChips, PostThumb, StatusBadge } from "./PostParts";
import { PostReviewModal } from "./PostReviewModal";
import styles from "./SocialPosts.module.scss";

const sections: { status: PostStatus; title: string; empty: string }[] = [
  { status: "Pending approval", title: "Needs your review", empty: "You’re all caught up." },
  { status: "Not approved", title: "Changes in progress", empty: "Nothing waiting on changes." },
  { status: "Approved", title: "Approved & scheduled", empty: "No approved posts yet." },
  { status: "Published", title: "Published", empty: "Nothing published yet." },
];

type Props = {
  posts: SocialPost[];
  accountName: string;
  canRespond: boolean;
  /** Post to open on arrival, e.g. from an announcement's "View post". */
  initialOpenId?: string;
};

/** The client's posts as cards, grouped by where each one is in approval. */
export function PortalSocialBoard({ posts, accountName, canRespond, initialOpenId }: Props) {
  const [openId, setOpenId] = useState<string | null>(initialOpenId ?? null);
  const open = posts.find((p) => p.id === openId);
  const withNew = posts.filter((p) => newAdminComments(p).length > 0);

  if (posts.length === 0) {
    return <EmptyState title="No posts yet" description="When Champion prepares social posts for you, they’ll appear here for your approval." />;
  }

  return (
    <>
      {withNew.length > 0 && (
        <section className={cx(styles.newBanner, "u-rise u-delay-2")} aria-label="New comments from Champion">
          <span className={styles.newBannerIcon} aria-hidden="true">
            <Icon name="message" size={16} strokeWidth={2.2} />
          </span>
          <div className={styles.newBannerText}>
            <strong>
              Champion left {withNew.length === 1 ? "a new comment" : `new comments on ${withNew.length} posts`}
            </strong>
            <span className={styles.newBannerLinks}>
              {withNew.map((p) => (
                <button key={p.id} type="button" onClick={() => setOpenId(p.id)}>
                  {p.title} →
                </button>
              ))}
            </span>
          </div>
        </section>
      )}

      {sections.map(({ status, title, empty }, i) => {
        const cards = posts.filter((p) => p.status === status);
        return (
          <section key={status} className={cx(styles.portalSection, `u-rise u-delay-${Math.min(i + 2, 5)}`)} aria-labelledby={`sp-${i}`}>
            <h2 id={`sp-${i}`} className={styles.portalTitle}>
              {title} <span className={styles.columnCount}>{cards.length}</span>
            </h2>
            {cards.length === 0 ? (
              <p className={styles.threadEmpty}>{empty}</p>
            ) : (
              <ul className={styles.portalGrid}>
                {cards.map((p) => {
                  const fresh = newAdminComments(p);
                  const latest = fresh.at(-1);
                  return (
                    <li key={p.id}>
                      <button type="button" className={cx(styles.portalCard, fresh.length > 0 && styles.portalCardNew, "u-lift")} onClick={() => setOpenId(p.id)}>
                        {latest && (
                          <span className={styles.cardNewStrip}>
                            <Icon name="message" size={13} strokeWidth={2.2} />
                            {fresh.length === 1 ? "New comment from Champion" : `${fresh.length} new comments from Champion`}
                          </span>
                        )}
                        <PostThumb image={p.image} format={p.format} size="lg" alt="" />
                        <span className={styles.cardBody}>
                          <span className={styles.cardTop}>
                            <strong className={styles.cardTitle}>{p.title}</strong>
                            <StatusBadge status={p.status} />
                          </span>
                          {latest ? (
                            <span className={styles.cardNewQuote}>“{latest.text}”</span>
                          ) : (
                            <span className={styles.cardCaption}>{p.caption}</span>
                          )}
                          <span className={styles.cardMeta}>
                            <Icon name="calendar" size={12} strokeWidth={2} /> {formatPublishDate(p.publishDate)} · {p.format}
                            <span className={styles.commentCount}>
                              <Icon name="message" size={12} strokeWidth={2} /> {p.comments.filter((c) => c.kind !== "sent").length}
                            </span>
                          </span>
                          <PlatformChips platforms={p.platforms} />
                          {status === "Pending approval" && canRespond && <span className={styles.reviewCta}>Review &amp; approve →</span>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}

      {open && <PostReviewModal key={open.id} post={open} accountName={accountName} canRespond={canRespond} onClose={() => setOpenId(null)} />}
    </>
  );
}
