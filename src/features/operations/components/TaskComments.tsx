"use client";

import { useEffect, useId, useRef, useState, useTransition, type ClipboardEvent, type DragEvent, type FormEvent } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { avatarToneFor } from "@/components/ui/tone";
import { relativeTime, useNowMinute } from "@/features/notifications/lib/time";
import { cx } from "@/utils/cx";
import { addTaskComment, deleteTaskComment, getTaskComments } from "../actions/tasks";
import { MAX_COMMENT_IMAGE_BYTES, MAX_COMMENT_IMAGES, MAX_COMMENT_UPLOAD_BYTES, type TaskComment, type TaskCommentImage } from "../types";
import styles from "./TaskComments.module.scss";

type TaskCommentsProps = {
  taskId: string;
  currentUserName: string;
  /** Super Admins can remove anyone's comment; everyone else only their own. */
  canModerate: boolean;
};

type Pending = { key: number; file: File; url: string };

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"];

const imageUrl = (taskId: string, commentId: string, image: TaskCommentImage) =>
  `/api/tasks/${encodeURIComponent(taskId)}/comments/${encodeURIComponent(commentId)}/images/${encodeURIComponent(image.id)}`;

/** The conversation on a task: notes and screenshots from whoever is working on it. */
export function TaskComments({ taskId, currentUserName, canModerate }: TaskCommentsProps) {
  const id = useId();
  const now = useNowMinute();
  const [comments, setComments] = useState<TaskComment[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [body, setBody] = useState("");
  const [pending, setPending] = useState<Pending[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [viewer, setViewer] = useState<{ src: string; name: string } | null>(null);
  const [posting, startPosting] = useTransition();
  const nextKey = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const listEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    getTaskComments(taskId).then((res) => {
      if (!live) return;
      if (res.ok) setComments(res.comments);
      else setLoadError(res.error);
    });
    return () => {
      live = false;
    };
  }, [taskId]);

  // Free the local previews when they're removed or the panel closes.
  const previews = useRef(pending);
  useEffect(() => {
    previews.current = pending;
  }, [pending]);
  useEffect(() => () => previews.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  const addFiles = (files: File[]) => {
    setError(null);
    const images = files.filter((f) => IMAGE_TYPES.includes(f.type));
    if (images.length < files.length) setError("Only PNG, JPG, GIF or WebP images can be attached.");
    const tooBig = images.find((f) => f.size > MAX_COMMENT_IMAGE_BYTES);
    if (tooBig) return setError(`“${tooBig.name}” is over 10 MB.`);
    const room = MAX_COMMENT_IMAGES - pending.length;
    if (images.length > room) setError(`Attach up to ${MAX_COMMENT_IMAGES} images per comment.`);
    const added = images.slice(0, Math.max(0, room)).map((file) => ({ key: nextKey.current++, file, url: URL.createObjectURL(file) }));
    if (pending.concat(added).reduce((n, p) => n + p.file.size, 0) > MAX_COMMENT_UPLOAD_BYTES) {
      added.forEach((p) => URL.revokeObjectURL(p.url));
      return setError("Images can add up to 25 MB per comment.");
    }
    setPending((prev) => [...prev, ...added]);
  };

  const removePending = (key: number) =>
    setPending((prev) => {
      const gone = prev.find((p) => p.key === key);
      if (gone) URL.revokeObjectURL(gone.url);
      return prev.filter((p) => p.key !== key);
    });

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    if (posting) return;
    if (!body.trim() && pending.length === 0) return setError("Write a comment or attach an image.");
    const form = new FormData();
    form.set("body", body);
    pending.forEach((p) => form.append("images", p.file, p.file.name));
    setError(null);
    startPosting(async () => {
      const res = await addTaskComment(taskId, form);
      if (!res.ok) return setError(res.error);
      setComments((prev) => [...(prev ?? []), res.comment]);
      setBody("");
      pending.forEach((p) => URL.revokeObjectURL(p.url));
      setPending([]);
      requestAnimationFrame(() => listEnd.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
    });
  };

  const remove = (comment: TaskComment) => {
    const before = comments;
    setComments((prev) => prev?.filter((c) => c.id !== comment.id) ?? null);
    deleteTaskComment(taskId, comment.id).then((res) => {
      if (!res.ok) {
        setComments(before);
        setError(res.error);
      }
    });
  };

  const onPaste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    const files = [...event.clipboardData.files];
    if (files.length) {
      event.preventDefault();
      addFiles(files);
    }
  };

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    addFiles([...event.dataTransfer.files]);
  };

  return (
    <section className={styles.section} aria-labelledby={`${id}-label`}>
      <div className={styles.head}>
        <span className={styles.headIcon} aria-hidden="true">
          <Icon name="message" size={15} strokeWidth={2.2} />
        </span>
        <h4 id={`${id}-label`} className={styles.label}>
          Comments
        </h4>
        {comments && comments.length > 0 && <span className={styles.count}>{comments.length}</span>}
      </div>

      {loadError ? (
        <p className={styles.error} role="alert">
          <Icon name="alert" size={14} strokeWidth={2} /> {loadError}
        </p>
      ) : comments === null ? (
        <div className={styles.loading} aria-label="Loading comments">
          <span />
          <span />
        </div>
      ) : comments.length === 0 ? (
        <p className={styles.empty}>No comments yet. Share an update, a question or a screenshot.</p>
      ) : (
        <ol className={styles.thread}>
          {comments.map((c) => (
            <li key={c.id} className={styles.comment}>
              <Avatar name={c.author} tone={avatarToneFor(c.author)} size="sm" />
              <div className={styles.bubbleWrap}>
                <div className={styles.meta}>
                  <span className={styles.author}>{c.author}</span>
                  {c.mine && <span className={styles.you}>You</span>}
                  <time className={styles.time} dateTime={c.createdAt} title={c.createdAt ? new Date(c.createdAt).toLocaleString() : undefined}>
                    {now && c.createdAt ? relativeTime(c.createdAt, now) : ""}
                  </time>
                  {(c.mine || canModerate) && (
                    <button type="button" className={styles.delete} onClick={() => remove(c)} aria-label="Delete comment" title="Delete comment">
                      <Icon name="trash" size={13} strokeWidth={2} />
                    </button>
                  )}
                </div>
                <div className={cx(styles.bubble, c.mine && styles.bubbleMine)}>
                  {c.body && <p className={styles.body}>{c.body}</p>}
                  {c.images.length > 0 && (
                    <div className={cx(styles.images, c.images.length === 1 && styles.imagesOne)}>
                      {c.images.map((img) => {
                        const src = imageUrl(taskId, c.id, img);
                        return (
                          <button key={img.id} type="button" className={styles.thumb} onClick={() => setViewer({ src, name: img.name })} aria-label={`Open ${img.name}`}>
                            {/* eslint-disable-next-line @next/next/no-img-element -- served by our own auth-checked route */}
                            <img src={src} alt={img.name} loading="lazy" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
      <div ref={listEnd} />

      <form
        className={cx(styles.composer, dragging && styles.composerDrag)}
        onSubmit={submit}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <Avatar name={currentUserName} tone={avatarToneFor(currentUserName)} size="sm" />
        <div className={styles.box}>
          <label htmlFor={`${id}-body`} className="sr-only">
            Write a comment
          </label>
          <textarea
            id={`${id}-body`}
            className={styles.textarea}
            value={body}
            onChange={(e) => {
              setBody(e.target.value);
              setError(null);
            }}
            onPaste={onPaste}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
            }}
            placeholder="Write a comment… paste or drop screenshots here"
            rows={2}
            maxLength={2000}
          />
          {pending.length > 0 && (
            <div className={styles.pending}>
              {pending.map((p) => (
                <span key={p.key} className={styles.pendingItem}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- local preview (blob: URL) */}
                  <img src={p.url} alt={p.file.name} />
                  <button type="button" onClick={() => removePending(p.key)} aria-label={`Remove ${p.file.name}`}>
                    <Icon name="close" size={11} strokeWidth={2.6} />
                  </button>
                </span>
              ))}
            </div>
          )}
          <div className={styles.toolbar}>
            <input
              ref={fileInput}
              type="file"
              accept={IMAGE_TYPES.join(",")}
              multiple
              hidden
              onChange={(e) => {
                addFiles([...(e.target.files ?? [])]);
                e.target.value = "";
              }}
            />
            <button type="button" className={styles.attach} onClick={() => fileInput.current?.click()} disabled={pending.length >= MAX_COMMENT_IMAGES}>
              <Icon name="image" size={15} strokeWidth={2} />
              Add image
            </button>
            <span className={styles.hint}>
              {pending.length}/{MAX_COMMENT_IMAGES} images · <kbd>⌘</kbd>
              <kbd>Enter</kbd> to post
            </span>
            <Button type="submit" variant="primary" size="sm" icon={posting ? undefined : "send"} disabled={posting || (!body.trim() && pending.length === 0)}>
              {posting ? "Posting…" : "Comment"}
            </Button>
          </div>
        </div>
      </form>
      {error && (
        <p className={styles.error} role="alert">
          <Icon name="alert" size={14} strokeWidth={2} /> {error}
        </p>
      )}

      {viewer && (
        <div className={styles.viewer} role="dialog" aria-label={viewer.name} onClick={() => setViewer(null)} onKeyDown={(e) => {
            if (e.key !== "Escape") return;
            // Close just the picture, not the task popup behind it.
            e.preventDefault();
            e.stopPropagation();
            setViewer(null);
          }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- served by our own auth-checked route */}
          <img src={viewer.src} alt={viewer.name} onClick={(e) => e.stopPropagation()} />
          <div className={styles.viewerBar}>
            <span>{viewer.name}</span>
            <a href={viewer.src} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
              <Icon name="externalLink" size={14} strokeWidth={2} /> Open full size
            </a>
            <button type="button" onClick={() => setViewer(null)} aria-label="Close image" autoFocus>
              <Icon name="close" size={16} strokeWidth={2} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
