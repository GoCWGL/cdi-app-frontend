"use client";

import { useId, useRef, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import { FormFooter } from "@/components/ui/FormSection";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { cx } from "@/utils/cx";
import { addAdminComment, deleteSocialPost, saveSocialPost } from "../actions/social-posts";
import { resizeImage } from "../lib/resize-image";
import { postFormats, postStatuses, socialPlatforms, type PostFormat, type SocialPlatform, type SocialPostInput, type SocialPostRow } from "../types";
import { CommentComposer } from "./CommentComposer";
import { CommentThread, PostPreview, StatusBadge } from "./PostParts";
import styles from "./SocialPosts.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  /** The post being edited; omit to create one. */
  post?: SocialPostRow;
  clients: { value: string; label: string }[];
  /** Pre-selected client for a new post. */
  defaultClientId?: string;
};

const blank = (clientId: string): SocialPostInput => ({
  clientId,
  title: "",
  caption: "",
  platforms: ["Instagram", "Facebook"],
  format: "Image",
  publishDate: new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10),
  image: null,
  intent: "draft",
});

const fromPost = (p: SocialPostRow): SocialPostInput => ({
  clientId: p.clientId,
  title: p.title,
  caption: p.caption,
  platforms: [...p.platforms],
  format: p.format,
  publishDate: p.publishDate,
  image: p.image,
  intent: "save",
  status: p.status,
});

/** Admin popup: the post's fields on the left, a live preview and the client's comments on the right. */
export function PostEditorModal({ open, onClose, post, clients, defaultClientId }: Props) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<SocialPostInput>(() => (post ? fromPost(post) : blank(defaultClientId ?? clients[0]?.value ?? "")));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const set = <K extends keyof SocialPostInput>(key: K, value: SocialPostInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setError(null);
  };

  const togglePlatform = (p: string) =>
    set("platforms", form.platforms.includes(p) ? form.platforms.filter((x) => x !== p) : [...form.platforms, p]);

  const pickImage = async (file: File | undefined) => {
    if (!file) return;
    try {
      set("image", await resizeImage(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "That image could not be used.");
    }
  };

  const submit = (intent: SocialPostInput["intent"]) => (event?: FormEvent) => {
    event?.preventDefault();
    if (!form.title.trim()) return setError("Give the post a title.");
    if (form.platforms.length === 0) return setError("Choose at least one platform.");
    startTransition(async () => {
      const res = await saveSocialPost(post?.id ?? null, { ...form, intent });
      if (!res.ok) return setError(res.error);
      onClose();
    });
  };

  const remove = () => {
    if (!post) return;
    if (!confirmDelete) return setConfirmDelete(true);
    startTransition(async () => {
      const res = await deleteSocialPost(post.id);
      if (!res.ok) return setError(res.error);
      onClose();
    });
  };

  const formId = `${id}-form`;
  const clientName = clients.find((c) => c.value === form.clientId)?.label ?? "Client";
  const canSend = !post || post.status === "Draft" || post.status === "Not approved";

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={post ? post.title : "New graphic for approval"}
      description={
        post
          ? `${post.clientName} · last updated ${new Date(post.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}`
          : "Create a graphic card. Save it as a draft, or send it to the client to approve."
      }
      icon={<IconTile icon={post ? "edit" : "plus"} tone="primary" size="lg" variant="solid" />}
      footer={
        <FormFooter status={error ? { tone: "error", content: error } : null} note={post ? <StatusBadge status={post.status} /> : undefined}>
          {post && (
            <Button type="button" variant={confirmDelete ? "danger" : "outline"} icon="trash" onClick={remove} disabled={pending}>
              {confirmDelete ? "Confirm delete" : "Delete"}
            </Button>
          )}
          <Button type="button" onClick={onClose}>
            Cancel
          </Button>
          {post ? (
            <Button type="submit" form={formId} icon="check" disabled={pending}>
              {pending ? "Saving…" : "Save"}
            </Button>
          ) : (
            <Button type="button" onClick={submit("draft")} icon="edit" disabled={pending}>
              Save draft
            </Button>
          )}
          {canSend && (
            <Button type="button" variant="primary" icon="send" onClick={submit("send")} disabled={pending}>
              {pending ? "Sending…" : post?.status === "Not approved" ? "Resend for approval" : "Send for approval"}
            </Button>
          )}
        </FormFooter>
      }
    >
      <div className={styles.editor}>
        <form id={formId} className={styles.editorForm} onSubmit={submit(post ? "save" : "draft")} noValidate>
          <SelectField id={`${id}-client`} label="Client" required options={clients} value={form.clientId} onChange={(e) => set("clientId", e.target.value)} />
          <TextField id={`${id}-title`} label="Title" required value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Holiday hours announcement" autoComplete="off" />

          <div className={styles.fieldBlock}>
            <label htmlFor={`${id}-caption`} className={styles.fieldLabel}>
              Caption
            </label>
            <textarea id={`${id}-caption`} className={styles.textarea} rows={5} maxLength={2200} value={form.caption} onChange={(e) => set("caption", e.target.value)} placeholder="Write the post copy, hashtags and call to action…" />
            <span className={styles.hint}>{form.caption.length} / 2200</span>
          </div>

          <fieldset className={styles.fieldBlock}>
            <legend className={styles.fieldLabel}>
              Platforms<span className={styles.req}>*</span>
            </legend>
            <div className={styles.toggleRow}>
              {socialPlatforms.map((p) => {
                const on = form.platforms.includes(p);
                return (
                  <button key={p} type="button" aria-pressed={on} className={cx(styles.toggle, on && styles.toggleOn)} onClick={() => togglePlatform(p)}>
                    {p}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className={styles.twoCol}>
            <SelectField id={`${id}-format`} label="Format" options={postFormats} value={form.format} onChange={(e) => set("format", e.target.value)} />
            <div className={styles.fieldBlock}>
              <label htmlFor={`${id}-date`} className={styles.fieldLabel}>
                Publish date<span className={styles.req}>*</span>
              </label>
              <input id={`${id}-date`} type="date" className={styles.input} value={form.publishDate} onChange={(e) => set("publishDate", e.target.value)} />
            </div>
          </div>

          {post && (
            <SelectField
              id={`${id}-status`}
              label="Status"
              options={postStatuses}
              value={form.status ?? post.status}
              onChange={(e) => set("status", e.target.value)}
              hint="Usually set by sending for approval and by the client’s answer. Mark Published once it’s live."
            />
          )}

          <div className={styles.fieldBlock}>
            <span className={styles.fieldLabel}>Image</span>
            <div className={styles.imageRow}>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={(e) => (pickImage(e.target.files?.[0]), (e.target.value = ""))} />
              <Button type="button" size="sm" icon="upload" onClick={() => fileRef.current?.click()}>
                {form.image ? "Replace image" : "Upload image"}
              </Button>
              {form.image && (
                <Button type="button" size="sm" icon="trash" onClick={() => set("image", null)}>
                  Remove
                </Button>
              )}
            </div>
          </div>
        </form>

        <aside className={styles.editorAside}>
          <h3 className={styles.asideTitle}>Preview</h3>
          <PostPreview accountName={clientName} title={form.title} caption={form.caption} image={form.image} format={form.format as PostFormat} platforms={form.platforms as SocialPlatform[]} publishDate={form.publishDate} />
          {post && (
            <>
              <h3 className={styles.asideTitle}>Activity &amp; comments</h3>
              <CommentThread comments={post.comments} />
              <CommentComposer onSubmit={(text) => addAdminComment(post.id, text)} placeholder="Reply to the client…" />
            </>
          )}
        </aside>
      </div>
    </Modal>
  );
}
