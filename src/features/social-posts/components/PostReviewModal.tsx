"use client";

import { useEffect, useId, useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { FormFooter } from "@/components/ui/FormSection";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { addAdminComment, addClientComment, markSocialPostSeen, respondToSocialPost } from "../actions/social-posts";
import { newAdminComments, unseenAdminActivity } from "../lib/post-meta";
import type { SocialPost } from "../types";
import { CommentComposer } from "./CommentComposer";
import { CommentThread, PostPreview, StatusBadge } from "./PostParts";
import styles from "./SocialPosts.module.scss";

type Props = {
  post: SocialPost;
  accountName: string;
  onClose: () => void;
  /** False when an admin is viewing the client's portal: they can comment as Champion but not approve. */
  canRespond: boolean;
};

/** Client popup: preview the post, then Approve or Not approve it, and comment. */
export function PostReviewModal({ post, accountName, onClose, canRespond }: Props) {
  const id = useId();
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const decidable = canRespond && post.status !== "Published";
  // Champion comments that were new when the popup opened stay highlighted while it's open.
  const [newIds] = useState(() => new Set(newAdminComments(post).map((c) => c.id)));

  // Opening the post counts as seeing what Champion did on it (only for the client themself).
  const [hasUnseen] = useState(() => unseenAdminActivity(post).length > 0);
  useEffect(() => {
    if (canRespond && hasUnseen) void markSocialPostSeen(post.id);
  }, [canRespond, hasUnseen, post.id]);

  const respond = (decision: "approve" | "reject") => {
    if (decision === "reject" && !rejecting) return setRejecting(true);
    if (decision === "reject" && !note.trim()) return setError("Tell us what to change so we can fix it.");
    startTransition(async () => {
      const res = await respondToSocialPost(post.id, decision, decision === "reject" ? note : "");
      if (!res.ok) return setError(res.error);
      onClose();
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={post.title}
      description={
        post.status === "Pending approval"
          ? "Review the graphic below. Approve it, or tell us what to change."
          : post.status === "Not approved"
            ? "We’re working on your changes. You can still approve it as is."
            : post.status === "Approved"
              ? "You approved this post. It will be published on the scheduled date."
              : "This post is live."
      }
      icon={<IconTile icon="image" tone="primary" size="lg" variant="solid" />}
      footer={
        <FormFooter status={error ? { tone: "error", content: error } : null} note={<StatusBadge status={post.status} />}>
          {!decidable ? (
            <Button type="button" onClick={onClose}>
              Close
            </Button>
          ) : rejecting ? (
            <>
              <Button type="button" onClick={() => (setRejecting(false), setError(null))} disabled={pending}>
                Back
              </Button>
              <Button type="button" variant="danger" icon="alert" onClick={() => respond("reject")} disabled={pending}>
                {pending ? "Sending…" : "Disapprove & send comment"}
              </Button>
            </>
          ) : (
            <>
              {post.status !== "Not approved" && (
                <Button type="button" icon="close" onClick={() => respond("reject")} disabled={pending}>
                  Disapprove
                </Button>
              )}
              {post.status !== "Approved" && (
                <Button type="button" variant="primary" icon="check" onClick={() => respond("approve")} disabled={pending}>
                  {pending ? "Approving…" : "Approve"}
                </Button>
              )}
            </>
          )}
        </FormFooter>
      }
    >
      <div className={styles.editor}>
        <PostPreview
          accountName={accountName}
          title={post.title}
          caption={post.caption}
          image={post.image}
          format={post.format}
          platforms={post.platforms}
          publishDate={post.publishDate}
        />
        <aside className={styles.editorAside}>
          {rejecting && (
            <div className={styles.fieldBlock}>
              <label htmlFor={`${id}-note`} className={styles.fieldLabel}>
                What should we change?<span className={styles.req}>*</span>
              </label>
              <textarea
                id={`${id}-note`}
                className={styles.textarea}
                rows={4}
                autoFocus
                value={note}
                onChange={(e) => (setNote(e.target.value), setError(null))}
                placeholder="e.g. Use the new team photo and change 12 years to 14."
              />
            </div>
          )}
          {post.status === "Not approved" && canRespond && !rejecting && (
            <p className={styles.rejectedNote}>
              You disapproved this post. Add more comments below anytime — the Champion team will update it and send it back for your approval.
            </p>
          )}
          <h3 className={styles.asideTitle}>Activity &amp; comments</h3>
          <CommentThread comments={post.comments} newIds={newIds} />
          {canRespond ? (
            !rejecting && (
              <CommentComposer
                onSubmit={(text) => addClientComment(post.id, text)}
                placeholder={post.status === "Not approved" ? "Add more details about what to change…" : "Ask a question or leave a note…"}
              />
            )
          ) : (
            <>
              <CommentComposer onSubmit={(text) => addAdminComment(post.id, text)} placeholder="Reply to the client…" />
              <p className={styles.hint}>You’re viewing the client’s portal. You can comment as Champion; only the client can approve or disapprove.</p>
            </>
          )}
        </aside>
      </div>
    </Modal>
  );
}
