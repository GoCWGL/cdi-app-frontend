"use client";

import { useEffect, useId, useRef, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { FormFooter } from "@/components/ui/FormSection";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { cx } from "@/utils/cx";
import { deleteSocialMediaPost, saveSocialMediaPost } from "../actions/social-media";
import { mediaSrc } from "../lib/post-meta";
import { platformProblems } from "../lib/platform-rules";
import { MAX_MEDIA_BYTES, X_MAX_TEXT, type SocialAccount, type SocialMediaPost } from "../types";
import styles from "./SocialPosts.module.scss";
import media from "./SocialMedia.module.scss";

type Props = {
  clientId: string;
  accountName: string;
  /** The client's connected accounts: only these can be targeted. */
  accounts: SocialAccount[];
  /** The post being edited (only while nothing has been published yet); omit to post something new. */
  post?: SocialMediaPost;
  /** Called after saving with what happened ("Published", "Scheduled"…), or with nothing on Cancel. */
  onClose: (done?: string) => void;
  /** Where the client's accounts are connected (linked from platforms that aren't). */
  accountsHref?: string;
};

const ACCEPT = "image/png,image/jpeg,image/webp,image/gif,video/mp4,video/quicktime,video/webm";

/** What's shown in the composer: a newly picked file, the post's current media, or nothing. */
type Preview = { kind: "Image" | "Video"; contentType: string; src: string } | null;
type When = "now" | "schedule";

/** "2026-12-10T09:30" in the browser's time zone, for a datetime-local input. */
function toLocalInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Admin popup: publish a post to the client's connected accounts now or at a set time, with an optional image or video. */
export function SocialMediaComposer({ clientId, accountName, accounts, post, onClose, accountsHref }: Props) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const usable = accounts.filter((a) => a.status === "Connected").map((a) => a.platform);
  const [caption, setCaption] = useState(post?.caption ?? "");
  const [platforms, setPlatforms] = useState<string[]>(() => (post ? post.platforms.filter((p) => usable.includes(p)) : usable));
  const [when, setWhen] = useState<When>(post ? "schedule" : "now");
  const [publishAt, setPublishAt] = useState(() => toLocalInput(post ? new Date(post.publishAt) : new Date(Date.now() + 60 * 60 * 1000)));
  const [file, setFile] = useState<File | null>(null);
  const [removeMedia, setRemoveMedia] = useState(false);
  const [preview, setPreview] = useState<Preview>(post?.media ? { kind: post.media.kind, contentType: post.media.contentType, src: mediaSrc(post) } : null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, startTransition] = useTransition();

  // Free the object URL of a picked file when it's replaced or the popup closes.
  useEffect(() => {
    if (!preview?.src.startsWith("blob:")) return;
    const src = preview.src;
    return () => URL.revokeObjectURL(src);
  }, [preview]);

  const problems = platformProblems(platforms, caption, preview && { kind: preview.kind, contentType: preview.contentType });

  const pickFile = (picked: File | undefined) => {
    if (!picked) return;
    const kind = picked.type.startsWith("video/") ? "Video" : picked.type.startsWith("image/") ? "Image" : null;
    if (!kind) return setError("Choose an image (PNG, JPG, GIF, WebP) or a video (MP4, MOV, WebM).");
    if (picked.size > MAX_MEDIA_BYTES) return setError("Files can be at most 25 MB.");
    setFile(picked);
    setRemoveMedia(false);
    setPreview({ kind, contentType: picked.type, src: URL.createObjectURL(picked) });
    setError(null);
  };

  const clearMedia = () => {
    setFile(null);
    setRemoveMedia(!!post?.media);
    setPreview(null);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!caption.trim() && !preview) return setError("Write a caption or add an image or video.");
    if (platforms.length === 0) return setError("Choose at least one account to publish to.");
    if (problems.length) return setError(problems[0]);
    let at: string | null = null;
    if (when === "schedule") {
      const date = new Date(publishAt);
      if (Number.isNaN(date.getTime())) return setError("Choose when to publish.");
      if (date.getTime() < Date.now() - 60_000) return setError("Choose a time in the future, or Publish now.");
      at = date.toISOString();
    }
    const data = new FormData();
    data.set("data", JSON.stringify({ caption, platforms, publishAt: at, removeMedia }));
    if (file) data.set("file", file, file.name);
    startTransition(async () => {
      const res = await saveSocialMediaPost(clientId, post?.id ?? null, data);
      if (!res.ok) return setError(res.error);
      onClose(at ? `Scheduled for ${new Date(at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}.` : "Sent. It goes live within a minute.");
    });
  };

  const remove = () => {
    if (!post) return;
    if (!confirmDelete) return setConfirmDelete(true);
    startTransition(async () => {
      const res = await deleteSocialMediaPost(post.id);
      if (!res.ok) return setError(res.error);
      onClose("Post deleted.");
    });
  };

  const toggle = (platform: string) => {
    setPlatforms((list) => (list.includes(platform) ? list.filter((x) => x !== platform) : [...list, platform]));
    setError(null);
  };

  const formId = `${id}-form`;
  const action = when === "now" ? "Publish now" : post ? "Save schedule" : "Schedule";
  const title = post ? "Edit scheduled post" : "New social media post";
  const description = post
    ? `Goes out to ${accountName}’s accounts at the time you set.`
    : `Publishes to ${accountName}’s connected accounts. They see it on their Social Media page.`;
  const footer = (
        <FormFooter status={error ? { tone: "error", content: error } : null}>
          {post && (
            <Button type="button" variant={confirmDelete ? "danger" : "outline"} icon="trash" onClick={remove} disabled={pending}>
              {confirmDelete ? "Confirm delete" : "Delete"}
            </Button>
          )}
          <Button type="button" onClick={() => onClose()}>
            Cancel
          </Button>
          <Button type="submit" form={formId} variant="primary" icon={when === "now" ? "send" : "clock"} disabled={pending || usable.length === 0}>
            {pending ? (file ? "Uploading…" : "Saving…") : action}
          </Button>
        </FormFooter>
  );
  const form = (
      <form id={formId} className={styles.editorForm} onSubmit={submit} noValidate>
        <fieldset className={styles.fieldBlock}>
          <legend className={styles.fieldLabel}>
            Publish to<span className={styles.req}>*</span>
          </legend>
          <div className={styles.toggleRow}>
            {/* Only the accounts the client integrated: Champion can't post anywhere else. */}
            {accounts.map((a) => {
              const on = platforms.includes(a.platform);
              const blocked = a.status !== "Connected";
              return (
                <button
                  key={a.platform}
                  type="button"
                  aria-pressed={on}
                  disabled={blocked}
                  title={blocked ? "Reconnect this account under Social Accounts first." : undefined}
                  className={cx(styles.toggle, on && styles.toggleOn)}
                  onClick={() => toggle(a.platform)}
                >
                  {a.platform} · {a.handle || a.name}
                  {blocked ? " (reconnect needed)" : ""}
                </button>
              );
            })}
            {accounts.length === 0 && <span className={styles.hint}>No connected accounts yet.</span>}
          </div>
          <span className={styles.hint}>
            {usable.length === 0
              ? `You can post once ${accountName} connects an account under Social Accounts. `
              : `Only the accounts ${accountName} connected under Social Accounts. `}
            {accountsHref && (
              <Link href={accountsHref} className={media.inlineLink}>
                {usable.length === 0 ? "Connect accounts →" : "Manage accounts →"}
              </Link>
            )}
          </span>
        </fieldset>

        <div className={styles.fieldBlock}>
          <label htmlFor={`${id}-caption`} className={styles.fieldLabel}>
            Caption
          </label>
          <textarea
            id={`${id}-caption`}
            className={styles.textarea}
            rows={5}
            maxLength={2200}
            value={caption}
            onChange={(e) => (setCaption(e.target.value), setError(null))}
            placeholder="Write the post copy, hashtags and call to action…"
          />
          <span className={styles.hint}>
            {caption.length} / {platforms.includes("X") ? `${X_MAX_TEXT} for X` : "2200"}
          </span>
        </div>

        <div className={styles.fieldBlock}>
          <span className={styles.fieldLabel}>Image or video</span>
          {preview &&
            (preview.kind === "Video" ? (
              <video className={media.preview} src={preview.src} controls playsInline preload="metadata" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- local preview or our own proxy route
              <img className={media.preview} src={preview.src} alt="" />
            ))}
          <div className={styles.imageRow}>
            <input ref={fileRef} type="file" accept={ACCEPT} hidden onChange={(e) => (pickFile(e.target.files?.[0]), (e.target.value = ""))} />
            <Button type="button" size="sm" icon="upload" onClick={() => fileRef.current?.click()}>
              {preview ? "Replace" : "Upload image or video"}
            </Button>
            {preview && (
              <Button type="button" size="sm" icon="trash" onClick={clearMedia}>
                Remove
              </Button>
            )}
          </div>
          <span className={styles.hint}>PNG, JPG, GIF, WebP, MP4, MOV or WebM, up to 25 MB. Instagram needs JPG images; TikTok needs a video or a JPG/WebP photo.</span>
        </div>

        {problems.length > 0 && (
          <ul className={media.ruleList} role="status">
            {problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}

        <div className={styles.fieldBlock}>
          <span className={styles.fieldLabel}>When</span>
          <div className={media.whenRow}>
            <SegmentedControl<When>
              ariaLabel="When to publish"
              variant="muted"
              size="sm"
              value={when}
              onChange={(v) => (setWhen(v), setError(null))}
              options={[
                { value: "now", label: "Publish now" },
                { value: "schedule", label: "Schedule" },
              ]}
            />
            {when === "schedule" && (
              <input
                id={`${id}-at`}
                aria-label="Publish at"
                type="datetime-local"
                className={styles.input}
                value={publishAt}
                min={toLocalInput(new Date())}
                onChange={(e) => (setPublishAt(e.target.value), setError(null))}
              />
            )}
          </div>
          <span className={styles.hint}>{when === "now" ? "Goes live within a minute." : "In your time zone. You can edit or delete it until it goes out."}</span>
        </div>
      </form>
  );

  return (
    <Modal
      open
      onClose={() => onClose()}
      title={title}
      description={description}
      icon={<IconTile icon={post ? "edit" : "send"} tone="primary" size="lg" variant="solid" />}
      footer={footer}
    >
      {form}
    </Modal>
  );
}
